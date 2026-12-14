# Firestore Security Specification (`LaoWangOPC` Dynamic Blog)

## 1. Data Invariants
1. **Default Deny**: All unspecified paths under `/databases/{database}/documents` are denied for read and write.
2. **Admin-Only Article Publishing**: Only verified admin users (`email == "ycylvww@gmail.com" && email_verified == true`, or a document in `/admins/{uid}`) may create, edit, or delete `/posts/{slug}`. Drafts (`published == false`) are readable only by admins.
3. **Verified-User Comments**: Only signed-in users with `email_verified == true` may create `/post_comments/{commentId}`, strictly binding `authorId == request.auth.uid` and `createdAt == request.time`. Comments are immutable on update; only the comment author or an admin may delete them.
4. **Deterministic One-Like-Per-User**: `/post_likes/{likeId}` strictly enforces `likeId == postSlug + "__" + request.auth.uid` and `userId == request.auth.uid`, preventing duplicate or forged likes.
5. **Private Synced Bookmarks**: `/user_bookmarks/{userId}/items/{postSlug}` is strictly isolated to `request.auth.uid == userId` with `email_verified == true`.
6. **Zero PII Exposure**: No email addresses, phone numbers, or private tokens are ever stored in public collections (`posts`, `post_comments`, `post_likes`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Post Create**: Extra key `isFeatured: true` in `/posts/{slug}` -> MUST BE DENIED (`hasOnly` check).
2. **Unverified Admin Email Spoof**: Request with `email: "ycylvww@gmail.com"` and `email_verified: false` creating a post -> MUST BE DENIED.
3. **Non-Admin Post Write**: Verified non-admin user attempting to create or edit `/posts/{slug}` -> MUST BE DENIED.
4. **Draft Leakage**: Unauthenticated or non-admin user reading `/posts/{slug}` where `published == false` -> MUST BE DENIED.
5. **Author Identity Spoofing on Comment**: User A creating `/post_comments/{id}` with `authorId: "user-B"` -> MUST BE DENIED.
6. **Oversized Comment Body (DoW)**: Comment with `body` > 1200 chars -> MUST BE DENIED.
7. **Forged Timestamp on Comment**: Comment with client-supplied `createdAt != request.time` -> MUST BE DENIED.
8. **Cross-User Comment Delete**: User B attempting to delete User A's comment -> MUST BE DENIED.
9. **Spoofed Like Document ID**: User A creating `/post_likes/post1__userB` -> MUST BE DENIED.
10. **Cross-User Bookmark Read**: User B attempting to `get` or `list` `/user_bookmarks/userA/items/...` -> MUST BE DENIED.
11. **Bookmark Value Poisoning**: User A updating bookmark `progress` to `999` (out of `[0, 100]`) -> MUST BE DENIED.
12. **Self-Escalation to Admin**: User A attempting to write `/admins/{userA}` -> MUST BE DENIED.
