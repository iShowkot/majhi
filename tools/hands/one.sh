cd /tmp/graft; T=$1; shift; for p in "$@"; do n=${p%:*}; python3 graft.py $n ${p#*:} | grep -vE "patch|gain" ; SRC=/tmp/castorig node put.mjs $n; python3 nos.py $n; done
