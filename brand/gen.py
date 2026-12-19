import json,sys
parts=json.load(open('glyphs.json'))
word=''.join(d for n,d in parts)
W=110  # waterline y
hull="M-285 -775C-215 -668 -125 -628 0 -628L1757 -628C1885 -628 1965 -676 2040 -812C2005 -640 1905 -538 1740 -538L20 -538C-135 -538 -235 -640 -285 -775Z"
OX=float(sys.argv[1]) if len(sys.argv)>1 else 740
svg=f'''<svg class="wm" viewBox="-340 -940 2440 1310" role="img" aria-label="মাঝি">
<defs><linearGradient id="wmG" x1="0" y1="-900" x2="0" y2="60" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#fbe9c8"/><stop offset="1" stop-color="#f0b96e"/></linearGradient>
<linearGradient id="wmF" x1="0" y1="{W}" x2="0" y2="{W+255}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="wmL" x1="-340" y1="0" x2="2100" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fbe9c8" stop-opacity="0"/><stop offset=".5" stop-color="#fbe9c8" stop-opacity=".9"/><stop offset="1" stop-color="#fbe9c8" stop-opacity="0"/></linearGradient>
<radialGradient id="wmLamp"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#ffc35e" stop-opacity=".9"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient>
<clipPath id="wmC"><rect x="850" y="-1000" width="1400" height="366"/><rect x="-400" y="-546" width="2600" height="655"/></clipPath>
<mask id="wmM"><rect x="-340" y="{W}" width="2440" height="360" fill="url(#wmF)"/></mask>
<filter id="wmR" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".004 .05" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="46" xChannelSelector="R" yChannelSelector="G"/></filter>
<g id="wmW"><g clip-path="url(#wmC)"><path d="{word}"/></g><path d="{hull}"/></g></defs>
<g mask="url(#wmM)"><g filter="url(#wmR)"><use href="#wmW" fill="#f7d9a6" transform="translate(0 {2*W}) scale(1 -1)"/></g></g>
<use href="#wmW" fill="url(#wmG)"/>
<g class="oar"><path d="M722 20L688 250" stroke="#f3c98f" stroke-width="20" stroke-linecap="round" fill="none"/><path d="M690 236C652 262 640 318 660 350C690 332 712 286 690 236Z" fill="#f0b96e" opacity=".6"/></g>
<rect x="-340" y="{W-2}" width="2440" height="4" fill="url(#wmL)"/>
<g fill="none" stroke="#fbe9c8" stroke-width="5" class="rip"><ellipse cx="706" cy="{W}" rx="70" ry="11" opacity=".7"/><ellipse cx="706" cy="{W}" rx="150" ry="22" opacity=".35"/></g>
<g class="lamp"><path d="M2040 -812L2040 -740" stroke="#f0b96e" stroke-width="7"/><circle cx="2040" cy="-705" r="130" fill="url(#wmLamp)"/><circle cx="2040" cy="-705" r="26" fill="#fff6d2"/></g>
</svg>'''
open('wm.svg','w').write(svg)
import cairosvg
inner=svg[svg.index('>')+1:svg.rindex('</svg>')].replace('href=','xlink:href=')
cairosvg.svg2png(bytestring=('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1220" height="655" viewBox="-340 -940 2440 1310"><rect x="-340" y="-940" width="2440" height="1310" fill="#3a2530"/>'+inner+'</svg>').encode(),write_to='wm.png')
