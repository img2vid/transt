#!/bin/sh
cd "$(dirname "$0")"
exec java -cp "classes:src:lib/provided/*" org.omegat.TransT "$@"
