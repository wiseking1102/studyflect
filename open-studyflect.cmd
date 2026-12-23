@echo off
rem Opens StudyFlect in Chrome on this PC.
rem The existing production hostname is retained until the new StudyFlect domain is connected.
rem This network workaround maps the current Vercel host to an edge address that responds here.
set CHROME="C:\Program Files\Google\Chrome\Application\chrome.exe"
if not exist %CHROME% set CHROME="C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
start "" %CHROME% --host-resolver-rules="MAP uniprep-tau.vercel.app 216.198.79.1, MAP uniprep-gold-dylan.vercel.app 216.198.79.1" https://uniprep-tau.vercel.app/
