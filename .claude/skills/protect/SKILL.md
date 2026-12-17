---
name: protect
description: Password protect a case study, change or find a password, unprotect, or restore protected work on a new computer.
---
# Protected pieces

**How it works.** The source stays in `private/<slug>/`, which git ignores. `node scripts/lock.mjs` encrypts words and images into `content/locked/<slug>.json`. Only that file is published.

Tell them these, once, in plain words:
- `private/` is **not backed up** by git. They should keep a copy somewhere safe, with the passwords.
- Anyone can download the locked file and keep guessing, so passwords must be long. The generated ones are strong.
- A viewer's device remembers the password for 30 days ("Lock on this device" forgets it). Changing the password and relocking ends that once published.
- The title stays visible. Anyone with the password can copy or share the content.
- This suits "not for casual eyes". For secrets that would cause real harm, don't publish them at all.

**New protected piece:** `node scripts/new.mjs <slug> "Title" --protected`, write it, `node scripts/lock.mjs`.

**Protect an open piece:** move `content/pieces/<slug>/` to `private/<slug>/`; in `site.json` keep only `slug` and `title` and add `"protected": true`; `node scripts/lock.mjs`. If it was ever committed, say clearly that **git history still contains it** and, if pushed, that it should be treated as seen. Rewriting history is a separate step to agree first.

**Password:** in `private/passwords.json`. To change it, edit or delete the entry (min 14 characters), then `node scripts/lock.mjs`. Old published copies still open with the old password.

**New computer:** `node scripts/restore.mjs <slug>` asks for the password in the terminal. Let them type it there, not in the chat. A lost password with a lost `private/` cannot be recovered.

**Unprotect:** confirm first. Restore if needed, move the folder to `content/pieces/<slug>/`, remove `protected`, delete the locked file, add summary and cover.
