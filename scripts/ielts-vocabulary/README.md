# IELTS word cards

Run from the repository root on macOS with Swift, Vision, NaturalLanguage and Python 3.
The public assets are already generated. To rebuild, create .local-preview/ielts-words and put these files in it.

- uk.txt from https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/en_UK.txt and its LICENSE as ipa.license
- omw.zip from https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/omw-1.4.zip for Chinese Open WordNet translations matched by synset
- wn.zip from https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/wordnet.zip
- ec.license from https://raw.githubusercontent.com/skywind3000/ECDICT/master/LICENSE for the existing .local-preview/ecdict.csv in the parent folder

Run these commands in order.

    swift scripts/ielts-vocabulary/recognize.swift
    python3 scripts/ielts-vocabulary/build.py
    python3 scripts/ielts-vocabulary/audit.py

Recognition reuses cached OCR for unchanged page JPGs. Invalidate the corresponding volume-page JSON when replacing a scan.
The audit uses OpenCV and NumPy to check bounds and contrast, not the meaning of the word.
Review unmatched.csv and review.txt in the local cache. Add targeted vocabulary in glosses.txt before rebuilding.
A gloss has five fields separated by spaces, with spaces allowed inside the last field.
They are the word, abbreviated part of speech, IPA, Chinese gloss and English definition.
The browser fetches only the open volume. Each page contains tuples of card index, left, top, width and height.
Coordinates use ten-thousandths of the displayed image, starting at the top left.

The second-pass corrections in reviewed.json depend on the original OCR order, volume, page, token and bounds. reviewed.py checks those fields before adding any targets. If the source changes, review affected occurrences against the scan before rebuilding the index. The local unmatched.csv contains only remaining rows. Some names use approximate pronunciation, including readings derived from CMUdict (https://github.com/cmusphinx/cmudict, see cmu.license).
