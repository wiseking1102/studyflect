@echo off
rem Opens UniPrep in Chrome on this PC.
rem This network blocks the default Vercel edge IP (216.198.79.195), so Chrome
rem is told to use another Vercel edge IP that answers from here.
set CHROME="C:\Program Files\Google\Chrome\Application\chrome.exe"
if not exist %CHROME% set CHROME="C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
start "" %CHROME% --host-resolver-rules="MAP uniprep-tau.vercel.app 216.198.79.1, MAP uniprep-gold-dylan.vercel.app 216.198.79.1" https://uniprep-tau.vercel.app/
