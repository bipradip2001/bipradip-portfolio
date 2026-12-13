#!/bin/bash
# Pulls the selected originals from Bipradip's link-shared Drive folders into assets-src/.
# Videos are never downloaded whole: ffmpeg seeks over HTTP and keeps an 8 s segment.
# KSFIC photos live in a private shared drive and were copied in by hand (see assets-src/ksfic).
set -euo pipefail
cd "$(dirname "$0")/.."
DL="https://drive.usercontent.google.com/download?export=download&confirm=t&id="
mkdir -p assets-src/{photo,poster,reel,hunkal,portrait}

img() { # folder name id
  [ -s "assets-src/$1/$2" ] || curl -sSLf -o "assets-src/$1/$2" "$DL$3"; echo "img $1/$2"; }

clip() { # name id [fraction-of-duration]
  local out="assets-src/reel/$1.mp4"; [ -s "$out" ] && { echo "skip $1"; return; }
  local url="$DL$2" frac="${3:-0.3}"
  local dur; dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$url" | cut -d. -f1)
  local start; start=$(awk "BEGIN{s=$dur*$frac; if ($dur<=12) s=0; printf \"%d\", s}")
  ffmpeg -loglevel error -y -ss "$start" -i "$url" -t 8 -an -c:v libx264 -crf 14 -preset veryfast -pix_fmt yuv420p "$out"
  echo "clip $1 (dur ${dur}s from ${start}s)"; }

# Portrait (current site)
[ -s assets-src/portrait/bipradip.jpg ] || curl -sSLf -o assets-src/portrait/bipradip.jpg "https://framerusercontent.com/images/CVnkRa99NtON1nVuxMY9PDby6HM.jpg"

# Photography (12)
img photo 01-dining.jpg 1mHrnfjTmIy8QDK5fX3ueyexvQgRIlDp6
img photo 02-staircase.jpg 1Oh_LZsijSQFdvK-eo1fZ9L4zVV0z1GDT
img photo 03-lounge.jpg 1FwprukSJCP3zgTOJ_GWY6qy7CTk8adqU
img photo 04-spiral.jpg 1OVZGGcJfGxqubQNz5Mz1DpcVwsmlaKj9
img photo 05-pendant.jpg 1g1rIsL0A2guCGMAzhEHim5l8XOUM4SZJ
img photo 06-bridal.jpg 1iQiLTKbrL_6mOe7EewtKiAjy4ByNL7Ns
img photo 07-heirloom.jpg 1-Mjq9KY_-rd191GdSkZE24QZ47IrMpF9
img photo 08-necklace-green.jpg 1D9HlfT9yVJSiX_k60_m1okoKjq5afNzx
img photo 09-diamond-set.jpg 1AlJld35w6b_bX59-C9s9L0GcNipFOQIb
img photo 10-ring.jpg 1GJ_oCZjkbD2pWhqWp3KJ18-En9Gfomlx
img photo 11-gold-rings.jpg 1aWYYBK4AxiQ8mykzONpDid8rlPMRnOlX
img photo 12-love-drunk.jpg 1Gld9Z0RtIyclzYOwjxXA-3sviIJguQ8b

# Hunkal Stays interiors (8)
img hunkal 01.jpg 1FW6lmbTGwb7QBVFaDwsHPNyvvaxZaDGa
img hunkal 02.jpg 1CwROMVhkrMapPzm6hBS6UlK8cSVAH2_F
img hunkal 03.jpg 1IbjXaZ9DTygTYe8CmTgf02PpHq6OAY9V
img hunkal 04.jpg 16JOfWDZM8tXbojmkSDiiknORIh7Tv7qm
img hunkal 05.jpg 1H7g2zphT0su1fVlCrO00YqlVkKve8Z0y
img hunkal 06.jpg 1W28Y1k2hGvkt537dxNQeomDBCKJ1YUj1
img hunkal 07.jpg 1Xc3rQwmVpnaBXeXRGQrCf-Fxv2YizcMT
img hunkal 08.jpg 1ab3gtK3EGeoPhOwP7FdYyKPZmLRxU32d

# Posters (12)
img poster 01-darsh-bollywood.png 1SFawl0LuSBjg2M8DyZHBxhDKdXandFW-
img poster 02-own-the-court.png 1k_FNMRGMcmIOaMOSxdLKTfJFMCYSCF-B
img poster 03-pickler.png 1E5MY0SKC_c4T4VGoX-9-RIT_XJMrLtD_
img poster 04-corporate-groove.png 1j-tf4XS_k-LGjtCvwFe5--tDLWBtDl7J
img poster 05-quality-time.png 1_IlZCuaRAa7KuMGN6X-Y00xI6p7FQQya
img poster 06-drop-dink.png 1O9u07bQgkF72hrw_maoJsnNfstE5nu7X
img poster 07-live-music.png 1TKhuoLV2D45JdWlO81KzQ_sGEeyuLaQx
img poster 08-ready-to-pickle.png 1Pizuv4F3WJ6awRltMmVgIMrA8Dr_sahG
img poster 09-caregiver.png 1G3dsJYIKBpMP8kvZZC5_T-ReeY0wVJjZ
img poster 10-savanth.png 1vrMJ_ybyTUQjNtv01a2RXAZjnJmrAlBb
img poster 11-what-is-pickleball.png 1SF6Y_USjzhxI2kfRWiujyM4TR_6-NeYA
img poster 12-eat-dink-repeat.png 19GpSJrSas6N8HCrbee2MX3WvgHiz_Xwk

# Video clips
clip ramaiah-commerce 1_SK0bCBeujc7awWdhBPvmXcNid9BIaux
clip ramaiah-humanities 1VP6qhZ6gWm7SopBZnHpFjIpo0ywxTUl1
clip ramaiah-masters 1gUKkTFL3sTwU7ozNitZhpaiaDZC6YT_O
clip ramaiah-science 1FgQyrisqOsArYEBqj78oK4wckqr3_Sjw
clip firstclub-product 1w640CmLJvxCzD3aBrI69_OqPZXN1FMHZ
clip firstclub-1 1LKUlN3EoHveE23qRkLGa0pT8NYCfXXiL
clip firstclub-2 1glagbjAXbC1SYylqbIMIMTIh9q-kgPfW
clip firstclub-3 1-hGUXn5IZVgFvPndWJBTGzcNQSh7KUrI
clip firstclub-4 14bNfqH_8wKQkTlt0I31aY_L_CO9nhwbl
clip firstclub-5 1Tuj-gX_vgpy8uTsd-Jpqky8XCs78dk-B
clip hunkal-stays 1QOfhIOT3k-aJ5q1JFvMPK4wD6Bx3olBm
clip ksfic-power-show 1etJfQDjDhzUE7MDQkk4Hh-u1aopmpyZK
clip care 1DCuEKxzWRgmJnfvin1X18mEN_NeZQoRQ
clip club-house 1xw1rhHglDSi284_Gw8-5b3BpDrl-TDO0
clip grocery-swap 1CtlwJNFe3vunL7goPFD-PSCN6VlzOeUO
clip yoga 1LzdtosOjlITgffTNYya7g0bN1nx-nefF
clip product-1 1hlC5nyL2yS0mtTLe4J5IFSlNEBosDGnA
clip product-2 1V0v7qtGfgthDUpZQ9d1kgvriOFX0vGNE
clip product-3 1klnTbV6vnjPdqYsaOtW4W73fltVI3Baw
clip product-4 1i96jxU6DyYjvgJszkLAKxLGYYT_P57lB
clip motion-2d 1A58JMWpeTdldCnrEqaSjjFhQZ8I9v8WQ
clip motion-3d 1k9szVYhkhRWjb1fNga4Vp4Y3YhhXBPga
clip typography 1A50GRDRZaRPHXXHnIA_7XsIdDtK6N9o6 0.5

# Round 2: one more photo, more vertical reels, second cuts of the long 1920x1080 films
img photo 13-pizza.jpg 1EgKcTdRa_jm8mRo3lZlB248_P1hf7rY0
clip travel-agency 1F-6XTDHrOnNebMz5e8AdFL2GkOxmNurB
clip logo-mockup 1EoHF4vCOlMUzQeq-HDnllpk55m26NRde
clip product-5 1nPu7kPmJsLNYqGLlTGrg53wLlL-VdCqG
clip product-motion 1-MhUNNr07YMAbW-5t2l4W4Kyh8a7z6KK
clip yoga-3 1E8snISjqGWYEuPsNwuHEBa8syHLstokq
clip care-2 1DCuEKxzWRgmJnfvin1X18mEN_NeZQoRQ 0.65
clip club-house-2 1xw1rhHglDSi284_Gw8-5b3BpDrl-TDO0 0.6
echo done
