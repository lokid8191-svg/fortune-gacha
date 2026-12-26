#!/bin/sh
# src를 합쳐 docs/에 배포용 파일을 만든다
set -e
cd "$(dirname "$0")"
mkdir -p build
python3 src/build.py fonts build/index.html
python3 deploy.py build/index.html web docs https://lokid8191-svg.github.io/fortune-gacha/
