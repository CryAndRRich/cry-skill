# Publishing a finished repo

Only when the user asks. Claude never commits, pushes or deletes remote branches.

## Before cleaning

- Check that every file path the code reads exists in git: a missing config can mean the README commands never worked.
- Before deleting notebooks or archives, look inside for embedded source bundles, which may hold the only copy of a missing file, and recover it first.

## Clean history

1. Check that the working branch is clean and pushed. List remote branches and pull requests.
2. Outside the repo, write a zip of the code (`git archive`) and a bundle of the full history (`git bundle create <file> --all`), and verify both.
3. After a yes, switch to main and run `git restore --source=<branch> --worktree -- .`. It keeps git-ignored folders and removes tracked files the branch no longer has.
4. Compare every file with the branch by blob hash (`git ls-tree -r <branch>` against `git hash-object`), not with `git status`, which compares with main.
5. The user commits and pushes. Only then, after a yes, delete the local branch. It needs `git branch -D`, because its commits are not merged.

Say beforehand: other remote branches still show the old history, pull request commits stay visible on GitHub after their branch is deleted, and a squashed history loses who contributed what, which matters for graded group projects.

## Stripping docstrings and comments

- Do it before any refactoring. Find docstrings with `ast` and comments with `tokenize`, never a regex (`#` also occurs in strings).
- First replace code that reads `__doc__` (for example argparse `description=__doc__`) with a short string. Keep argparse `help=`. In notebooks, remove markdown cells and keep `!` and `%` lines.
- Prove that the AST without docstrings is identical before and after.
