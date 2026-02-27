import Array "mo:core/Array";
import List "mo:core/List";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Text "mo:core/Text";
import VarArray "mo:core/VarArray";
import Nat "mo:core/Nat";

import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // ----- TYPES -----

  // User Profile
  type Profile = {
    displayName : Text;
    bio : Text;
    avatarUrl : ?Text;
    preferences : UserPreferences;
  };

  type UserPreferences = {
    defaultPlatform : PlatformType;
    defaultTone : Tone;
  };

  type PlatformType = {
    #instagram;
    #linkedIn;
    #facebook;
  };

  type Tone = {
    #professional;
    #fun;
    #emotional;
    #formal;
  };

  // Event
  type Event = {
    id : Text;
    owner : Principal;
    name : Text;
    dateTime : Int;
    location : Text;
    eventType : EventType;
    status : EventStatus;
    createdAt : Int;
  };

  type EventType = {
    #birthday;
    #wedding;
    #conference;
    #concert;
    #sports;
    #party;
    #other;
  };

  type EventStatus = {
    #upcoming;
    #ongoing;
    #past;
  };

  // Reminder
  type Reminder = {
    id : Text;
    eventId : Text;
    reminderType : ReminderType;
    message : Text;
    acknowledged : Bool;
    createdAt : Int;
  };

  type ReminderType = {
    #twentyFourHour;
    #twoHour;
    #duringEvent;
    #afterEvent;
  };

  // Media Item
  type MediaItem = {
    id : Text;
    eventId : Text;
    owner : Principal;
    blob : Storage.ExternalBlob;
    fileName : Text;
    fileType : Text;
    isHighlight : Bool;
    orderIndex : Int;
    uploadedAt : Int;
  };

  // Caption Draft
  type CaptionDraft = {
    id : Text;
    eventId : Text;
    owner : Principal;
    platform : PlatformType;
    tone : Tone;
    captionText : Text;
    hashtags : [Text];
    emojiFormatted : Bool;
    isDraft : Bool;
    createdAt : Int;
    updatedAt : Int;
  };

  // AI Suggestion
  type AISuggestion = {
    suggestedPlatform : PlatformType;
    suggestedPostTime : Text;
    platformReason : Text;
  };

  // Analytics
  type EngagementRecord = {
    eventId : Text;
    platform : PlatformType;
    impressions : Nat;
    likes : Nat;
    shares : Nat;
  };

  // ----- STATE -----
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  let profilesMap = Map.empty<Principal, Profile>();
  let eventsMap = Map.empty<Text, Event>();
  let remindersMap = Map.empty<Text, Reminder>();
  let mediaItemsMap = Map.empty<Text, MediaItem>();
  let captionDraftsMap = Map.empty<Text, CaptionDraft>();
  let analyticsMap = Map.empty<Text, EngagementRecord>();

  // ----- PROFILE FUNCTIONS -----
  public query ({ caller }) func getCallerUserProfile() : async ?Profile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    profilesMap.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : Profile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    profilesMap.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?Profile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    profilesMap.get(user);
  };

  // ----- EVENT FUNCTIONS -----
  public shared ({ caller }) func createEvent(event : Event) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create events");
    };
    let newEvent = {
      event with owner = caller;
      status = #upcoming;
      createdAt = Time.now();
    };
    eventsMap.add(event.id, newEvent);
    generateRemindersForEvent(event.id, caller);
    event.id;
  };

  public query ({ caller }) func getCallerEvents() : async [Event] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view events");
    };
    let now = Time.now();
    eventsMap.values().toArray().filter(
      func(event) { event.owner == caller }
    ).map(
      func(event) {
        let updatedStatus = computeEventStatus(event.dateTime, now);
        { event with status = updatedStatus };
      }
    ).sort(
      func(event1, event2) {
        Int.compare(event1.dateTime, event2.dateTime);
      }
    );
  };

  func computeEventStatus(eventTime : Int, now : Int) : EventStatus {
    if (now < eventTime) { #upcoming } else {
      if (now > (eventTime + 2 * 3600000000000)) { #past } else { #ongoing };
    };
  };

  // ----- REMINDER FUNCTIONS -----
  func reminderTypeToText(reminderType : ReminderType) : Text {
    switch (reminderType) {
      case (#twentyFourHour) { "twentyFourHour" };
      case (#twoHour) { "twoHour" };
      case (#duringEvent) { "duringEvent" };
      case (#afterEvent) { "afterEvent" };
    };
  };

  func generateRemindersForEvent(eventId : Text, owner : Principal) {
    let now = Time.now();
    let reminderTypes : [ReminderType] = [#twentyFourHour, #twoHour, #duringEvent, #afterEvent];
    let messages : [Text] = [
      "Don't forget your event tomorrow!",
      "Your event is in 2 hours!",
      "Remember to share moments during the event.",
      "Share your memories after the event."
    ];
    let reminders = List.empty<Reminder>();

    for (i in Nat.range(0, 4)) {
      if (i < reminderTypes.size() and i < messages.size()) {
        let reminder = {
          id = eventId # "_" # reminderTypeToText(reminderTypes[i]);
          eventId;
          reminderType = reminderTypes[i];
          message = messages[i];
          acknowledged = false;
          createdAt = now;
        };
        reminders.add(reminder);
      };
    };

    for (reminder in reminders.values()) {
      remindersMap.add(reminder.id, reminder);
    };
  };

  public shared ({ caller }) func acknowledgeReminder(reminderId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can acknowledge reminders");
    };
    switch (remindersMap.get(reminderId)) {
      case (null) { Runtime.trap("Reminder not found") };
      case (?reminder) {
        // Verify ownership through event
        switch (eventsMap.get(reminder.eventId)) {
          case (null) { Runtime.trap("Event not found") };
          case (?event) {
            if (event.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
              Runtime.trap("Unauthorized: Can only acknowledge reminders for your own events");
            };
            let updatedReminder = { reminder with acknowledged = true };
            remindersMap.add(reminderId, updatedReminder);
          };
        };
      };
    };
  };

  public query ({ caller }) func getEventReminders(eventId : Text) : async [Reminder] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view reminders");
    };
    // Verify ownership
    switch (eventsMap.get(eventId)) {
      case (null) { Runtime.trap("Event not found") };
      case (?event) {
        if (event.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view reminders for your own events");
        };
        remindersMap.values().toArray().filter(
          func(reminder) { reminder.eventId == eventId }
        );
      };
    };
  };

  // ----- MEDIA FUNCTIONS -----
  public shared ({ caller }) func addMediaItem(media : MediaItem) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add media");
    };
    // Verify ownership of event
    switch (eventsMap.get(media.eventId)) {
      case (null) { Runtime.trap("Event not found") };
      case (?event) {
        if (event.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only add media to your own events");
        };
        let newMedia = {
          media with owner = caller;
          uploadedAt = Time.now();
        };
        mediaItemsMap.add(media.id, newMedia);
        media.id;
      };
    };
  };

  public query ({ caller }) func getEventMedia(eventId : Text) : async [MediaItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view media");
    };
    // Verify ownership
    switch (eventsMap.get(eventId)) {
      case (null) { Runtime.trap("Event not found") };
      case (?event) {
        if (event.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view media for your own events");
        };
        mediaItemsMap.values().toArray().filter(
          func(media) { media.eventId == eventId }
        );
      };
    };
  };

  // ----- CAPTION DRAFTS -----
  public shared ({ caller }) func createCaptionDraft(caption : CaptionDraft) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create captions");
    };
    // Verify ownership of event
    switch (eventsMap.get(caption.eventId)) {
      case (null) { Runtime.trap("Event not found") };
      case (?event) {
        if (event.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only create captions for your own events");
        };
        let now = Time.now();
        let newCaption = {
          caption with
          owner = caller;
          createdAt = now;
          updatedAt = now;
        };
        captionDraftsMap.add(caption.id, newCaption);
        caption.id;
      };
    };
  };

  public shared ({ caller }) func updateCaptionText(
    captionId : Text,
    captionText : Text,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update captions");
    };
    switch (captionDraftsMap.get(captionId)) {
      case (null) { Runtime.trap("Caption not found") };
      case (?caption) {
        if (caption.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only update your own captions");
        };
        let updatedCaption = { caption with captionText; updatedAt = Time.now() };
        captionDraftsMap.add(captionId, updatedCaption);
      };
    };
  };

  public query ({ caller }) func getEventCaptions(eventId : Text) : async [CaptionDraft] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view captions");
    };
    // Verify ownership
    switch (eventsMap.get(eventId)) {
      case (null) { Runtime.trap("Event not found") };
      case (?event) {
        if (event.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view captions for your own events");
        };
        captionDraftsMap.values().toArray().filter(
          func(caption) { caption.eventId == eventId }
        );
      };
    };
  };

  // ----- AI SUGGESTIONS -----
  public query ({ caller }) func getAISuggestion(eventType : EventType) : async AISuggestion {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get AI suggestions");
    };
    switch (eventType) {
      case (#birthday) {
        {
          suggestedPlatform = #instagram;
          suggestedPostTime = "Evening 6-8pm";
          platformReason = "Personal celebrations perform best on Instagram";
        };
      };
      case (#wedding) {
        {
          suggestedPlatform = #instagram;
          suggestedPostTime = "Golden hour 5-7pm";
          platformReason = "Wedding content thrives on visual platforms";
        };
      };
      case (#conference) {
        {
          suggestedPlatform = #linkedIn;
          suggestedPostTime = "Tuesday-Thursday 9-11am";
          platformReason = "Professional events get highest LinkedIn engagement";
        };
      };
      case (#concert) {
        {
          suggestedPlatform = #instagram;
          suggestedPostTime = "Night 8-11pm";
          platformReason = "Live event energy peaks on Instagram Stories";
        };
      };
      case (#sports) {
        {
          suggestedPlatform = #facebook;
          suggestedPostTime = "Post-game 3-5pm";
          platformReason = "Sports communities are strongest on Facebook";
        };
      };
      case (#party) {
        {
          suggestedPlatform = #instagram;
          suggestedPostTime = "Weekend evening 7-9pm";
          platformReason = "Party content performs well on Instagram";
        };
      };
      case (#other) {
        {
          suggestedPlatform = #instagram;
          suggestedPostTime = "Weekday noon 12-2pm";
          platformReason = "General content sees good midday engagement";
        };
      };
    };
  };

  // ----- ANALYTICS -----
  public shared ({ caller }) func addOrUpdateEngagement(record : EngagementRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add analytics");
    };
    // Verify ownership of event
    switch (eventsMap.get(record.eventId)) {
      case (null) { Runtime.trap("Event not found") };
      case (?event) {
        if (event.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only add analytics for your own events");
        };
        analyticsMap.add(record.eventId, record);
      };
    };
  };

  public query ({ caller }) func getEventEngagement(eventId : Text) : async ?EngagementRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view analytics");
    };
    // Verify ownership
    switch (eventsMap.get(eventId)) {
      case (null) { Runtime.trap("Event not found") };
      case (?event) {
        if (event.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view analytics for your own events");
        };
        analyticsMap.get(eventId);
      };
    };
  };
};
