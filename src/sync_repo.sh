#!/bin/sh
# copy the built game, its sources, tests and the 52in1 package into the git checkout, then commit and push
set -e
R=/home/claude/valley-lift
H=/home/user/heli
MSG="$1"
mkdir -p "$R/src/test" "$R/PACKAGE"
cp "$H/build/valley-lift.html" "$R/valley-lift.html"
cp "$H"/*.js "$H"/*.mjs "$H"/*.sh "$H/shell_head.html" "$R/src/"
cp "$H"/test/*.mjs "$R/src/test/"
cp -R /mnt/project-files/games/PACKAGE/. "$R/PACKAGE/"
cd "$R"
git add -A
if git diff --cached --quiet; then echo "nothing to commit"; exit 0; fi
git commit -q -m "$MSG" -m "Co-Authored-By: Claude <noreply@anthropic.com>"
git -c push.negotiate=true push -u origin rounds 2>&1 | tail -3
