#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p classes
find src -name '*.java' > files
java -cp 'lib/provided/*' Compile.java --release 17 -proc:none -encoding UTF-8 -d classes @files
