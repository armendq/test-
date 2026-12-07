# Crowdstoon channel art

Original vector art for the channel Crowdstoon (series: You Run This Town). Made 2026-12-07 by the chat session.

- `make.py`: draws the mark (three comment-heads, the front one with a speech tail) and the YouTube banner (2560x1440, title block inside the 1546x423 all-device area, a crowd of comment-heads for the TV crop). Renders through Playwright.
- `crowdstoon_mark.svg`: the profile picture as SVG (sky background, 1080x1080).

Fonts (Open Font Licence, not committed): Lilita One and Baloo 2 from github.com/google/fonts.

```sh
mkdir -p fonts && cd fonts
curl -sO https://raw.githubusercontent.com/google/fonts/main/ofl/lilitaone/LilitaOne-Regular.ttf
curl -s -o Baloo2.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/baloo2/Baloo2%5Bwght%5D.ttf"
cd .. && python3 make.py          # out/avatar_sky_1080.png, out/banner_2560.png
GUIDE=1 python3 make.py           # out/banner_guide.png with the safe-area lines
```

Hosted (media branch): `media/crowdstoon_profile_1080.png`, `media/crowdstoon_youtube_banner_2560.jpg`.

Rules: no known character, logo or mascot. The heads are comment bubbles with the block cast's rounded-square eyes. No yellow front head, no purple bubble (too close to other brands' marks). Checked at 110 and 40 px in a circle on white and on black.
