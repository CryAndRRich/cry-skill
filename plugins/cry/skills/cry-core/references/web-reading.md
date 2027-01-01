# Reading the web

Adapted from Agent Reach (Panniantong/Agent-Reach, MIT); the tool itself is not used.

## Reading

- Public content: use the built-in search and fetch tools first. Check the body text, the comments and the subtitles separately; when they are enough, answer without adding tools or logins.
- Say which of these you actually have. A snippet, a page shell, a comment count or a list of subtitle tracks is not the body, the comments or the subtitles.
- A video: its content is the transcript or subtitles, not the title and description. If no tool can fetch them, say so instead of guessing from the title.
- A text-only read of an image or video post never claims to understand the image or video.
- Never fill in a value that the page hides, encodes or blurs (a salary, a price, a name). Open the detail page, or say that it is hidden.
- A platform name or link in the request only identifies the source. It never triggers installing a tool or logging in.

## When a site pushes back

- Login required, rate limit, captcha or risk check: stop that attempt, keep the results already gathered, and tell the user which site and why. Never retry with other accounts, backends or browsers, never loop, and never use tools made to evade bot detection. A network failure or a failure on one machine does not mean "login required".
- The user logs in by themselves. Never log in for them, and never ask for, print or copy passwords, cookies or session tokens.
- Read only: never post, comment, like or message from the user's accounts.
