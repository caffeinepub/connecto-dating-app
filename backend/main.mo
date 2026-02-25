import List "mo:core/List";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Bool "mo:core/Bool";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  type Gender = {
    #male;
    #female;
    #other;
  };

  type UserProfile = {
    displayName : Text;
    age : Nat;
    gender : Gender;
    bio : Text;
    interests : [Text];
    photos : [Storage.ExternalBlob];
    location : Text;
    preferredGender : Gender;
    ageRange : (Nat, Nat);
    isVisible : Bool;
  };

  let profiles = Map.empty<Principal, UserProfile>();

  type Like = {
    liker : Principal;
    liked : Principal;
  };

  let likes = Map.empty<Text, Like>();

  type Match = {
    user1 : Principal;
    user2 : Principal;
    timestamp : Time.Time;
  };

  let matches = Map.empty<Text, Match>();

  type FreeMessage = {
    id : Nat;
    sender : Principal;
    receiver : Principal;
    text : Text;
    timestamp : Time.Time;
  };

  let messages = Map.empty<Nat, FreeMessage>();
  var nextMessageId = 0;

  type Notification = {
    user : Principal;
    message : Text;
    timestamp : Time.Time;
  };

  let notifications = Map.empty<Nat, Notification>();
  var nextNotificationId = 0;

  module FreeMessage {
    public func compare(message1 : FreeMessage, message2 : FreeMessage) : Order.Order {
      Nat.compare(message1.id, message2.id);
    };
  };

  // Registration is open to any non-anonymous caller (guest role).
  // After creating the profile, the caller is promoted to #user role.
  public shared ({ caller }) func registerUser(
    displayName : Text,
    age : Nat,
    gender : Gender,
    bio : Text,
    interests : [Text],
    location : Text,
    preferredGender : Gender,
    ageRange : (Nat, Nat)
  ) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous principals cannot register");
    };
    // #user role required to create a profile.
    if (profiles.containsKey(caller)) { Runtime.trap("User already exists") };

    let profile : UserProfile = {
      displayName;
      age;
      gender;
      bio;
      interests;
      photos = [];
      location;
      preferredGender;
      ageRange;
      isVisible = true;
    };
    profiles.add(caller, profile);

    // Safely assign the #user role after successful registration.
    AccessControl.assignRole(accessControlState, caller, caller, #user);
  };

  public shared ({ caller }) func uploadProfilePhoto(blob : Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload profile photos");
    };
    let profile = getProfile(caller);

    if (profile.photos.size() >= 5) {
      Runtime.trap("Maximum 5 photos allowed. ");
    };

    let newPhotos = profile.photos.concat([blob]);
    let newProfile : UserProfile = {
      displayName = profile.displayName;
      age = profile.age;
      gender = profile.gender;
      bio = profile.bio;
      interests = profile.interests;
      photos = newPhotos;
      location = profile.location;
      preferredGender = profile.preferredGender;
      ageRange = profile.ageRange;
      isVisible = profile.isVisible;
    };

    profiles.add(caller, newProfile);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get their profile");
    };
    profiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    profiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(updatedProfile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    let existingProfile = getProfile(caller);

    let newProfile : UserProfile = {
      displayName = updatedProfile.displayName;
      age = existingProfile.age;
      gender = existingProfile.gender;
      bio = updatedProfile.bio;
      interests = updatedProfile.interests;
      photos = existingProfile.photos;
      location = existingProfile.location;
      preferredGender = updatedProfile.preferredGender;
      ageRange = updatedProfile.ageRange;
      isVisible = updatedProfile.isVisible;
    };

    profiles.add(caller, newProfile);
  };

  public query ({ caller }) func getDiscoveryFeed() : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access the discovery feed");
    };
    let callerProfile = switch (profiles.get(caller)) {
      case (null) { Runtime.trap("User not found") };
      case (?profile) { profile };
    };

    let filteredProfiles = profiles.values().toArray().filter(
      func(profile) {
        profile.isVisible and profile.age >= callerProfile.ageRange.0 and profile.age <= callerProfile.ageRange.1
      }
    );

    filteredProfiles;
  };

  public shared ({ caller }) func likeUser(likedUser : Principal) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like other users");
    };
    let likeKey = caller.toText() # "-" # likedUser.toText();

    if (likes.containsKey(likeKey)) { return false };
    if (profiles.get(caller) == null or profiles.get(likedUser) == null) { return false };

    let like : Like = {
      liker = caller;
      liked = likedUser;
    };

    likes.add(likeKey, like);

    let reverseKey = likedUser.toText() # "-" # caller.toText();
    switch (likes.get(reverseKey)) {
      case (null) { return false };
      case (?_) {
        let newMatch : Match = {
          user1 = caller;
          user2 = likedUser;
          timestamp = Time.now();
        };
        let matchKey = caller.toText() # "-" # likedUser.toText();
        matches.add(matchKey, newMatch);

        addNotification(likedUser, "You have a new match with " # getDisplayName(caller));

        return true;
      };
    };
  };

  public query ({ caller }) func getMatches() : async [Match] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view matches");
    };
    let userMatches = matches.values().toArray().filter(
      func(m) {
        m.user1 == caller or m.user2 == caller;
      }
    );
    userMatches;
  };

  public shared ({ caller }) func sendMessage(receiver : Principal, text : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };
    ignore checkMatch(caller, receiver);

    let message : FreeMessage = {
      id = nextMessageId;
      sender = caller;
      receiver;
      text;
      timestamp = Time.now();
    };
    messages.add(nextMessageId, message);
    nextMessageId += 1;

    addNotification(receiver, "New message from " # getDisplayName(caller));
  };

  public query ({ caller }) func getMessages(chatUser : Principal) : async [FreeMessage] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can read messages");
    };
    ignore checkMatch(caller, chatUser);

    let userMessages = messages.values().toArray().filter(
      func(m) {
        (m.sender == caller and m.receiver == chatUser) or (m.sender == chatUser and m.receiver == caller);
      }
    );

    userMessages.sort();
  };

  public query ({ caller }) func getNotifications() : async [Notification] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view notifications");
    };
    let userNotifications = notifications.values().toArray().filter(
      func(n) {
        n.user == caller;
      }
    );
    userNotifications;
  };

  public shared ({ caller }) func updateVisibility(isVisible : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update visibility");
    };
    let profile = getProfile(caller);
    let newProfile : UserProfile = {
      displayName = profile.displayName;
      age = profile.age;
      gender = profile.gender;
      bio = profile.bio;
      interests = profile.interests;
      photos = profile.photos;
      location = profile.location;
      preferredGender = profile.preferredGender;
      ageRange = profile.ageRange;
      isVisible;
    };
    profiles.add(caller, newProfile);
  };

  public shared ({ caller }) func blockUser(_ : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can block other users");
    };
    Runtime.trap("Blocking users is not implemented. ");
  };

  func checkMatch(user1 : Principal, user2 : Principal) : Bool {
    let hasMatch = matches.values().toArray().any(func(m) { (m.user1 == user1 and m.user2 == user2) or (m.user1 == user2 and m.user2 == user1) });
    if (not hasMatch) {
      Runtime.trap("No match between users");
    };
    true;
  };

  func getProfile(user : Principal) : UserProfile {
    switch (profiles.get(user)) {
      case (null) { Runtime.trap("User not found") };
      case (?p) { p };
    };
  };

  func getDisplayName(user : Principal) : Text {
    switch (profiles.get(user)) {
      case (null) { user.toText() };
      case (?profile) { profile.displayName };
    };
  };

  func addNotification(user : Principal, message : Text) {
    let notification : Notification = {
      user;
      message;
      timestamp = Time.now();
    };
    notifications.add(nextNotificationId, notification);
    nextNotificationId += 1;
  };
};
