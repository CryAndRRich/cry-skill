# Long jobs and queues

## Stop, resume and code changes

- Before a long job, prove stop and resume with a real short run: stop it in the middle, resume it, and check that no step is missing or logged twice and that the final evaluation still runs. When several runs save large checkpoints to one disk, stagger the saves or take a file lock, and count the peak disk use with old and new files together.
- Changing code while jobs wait in a queue: a waiting run imports the files when it starts, so an edit changes runs that have not begun. Put new files in a separate folder until the queue has ended, prove there that shared parts give bit-identical outputs, then copy them over. Compare checksums after every sync: a full disk can cut files silently.

## Unattended queue

When the user asks for unattended running, one queue process on the server may wait, only for the GPU the user named.
- Detached (`setsid` + `nohup`), logs every decision, has a time limit. It checks the disk, and free memory over a full minute less what the user's own runs can still grow by.
- A run that ran out of memory is started once more; a run stopped by somebody ends the queue. Decision rules between stages are those already in the plan.
- Dry-run it with fakes for each case (normal, stopped, out of memory, no room). The hand-off file says what it does, where its results are and how to stop it.
