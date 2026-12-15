<template>
  <!-- A single illustration for every target; the wallpaper follows the actual theme. -->
  <svg viewBox="0 0 360 224" fill="none" aria-hidden="true" focusable="false">
    <path fill="var(--splash)" d="M29 122C1 85 43 44 88 54c20-51 99-51 119-9 37-23 98-9 97 38 59 7 56 83 6 90-9 37-66 44-94 21-46 29-110 20-130-11-41 17-83-22-57-61Z" />
    <path d="M18 159C-20 120 125 75 242 70s141 32 44 63c-83 27-221 35-252 11"
      stroke="var(--orbit)" stroke-width="1.7" stroke-dasharray="5 6" stroke-linecap="round" />
    <g transform="rotate(-9 131 114)" stroke="#073042" stroke-linejoin="round" stroke-width="3">
      <rect x="60" y="50" width="176" height="116" rx="15" fill="#073042" />
      <rect x="55" y="44" width="176" height="116" rx="15" fill="#f4fcff" />
      <path d="M55 72V59q0-15 15-15h146q15 0 15 15v13Z" fill="#82caff" />
      <g fill="#073042" stroke="none">
        <circle cx="72" cy="58" r="3"/><circle cx="83" cy="58" r="3"/><circle cx="94" cy="58" r="3"/>
      </g>
      <path d="M77 96h28m14 0h37m-68 18h28m14 0h48m-101 18h43" stroke="#4385ec" stroke-width="7" stroke-linecap="round" />
      <path d="M119 96h37m-68 18h28" stroke="#00a669" stroke-width="7" stroke-linecap="round" />
    </g>
    <g transform="rotate(12 225 111)">
      <rect x="176" y="23" width="112" height="184" rx="22" fill="#073042" />
      <rect x="171" y="18" width="112" height="184" rx="22" fill="#fffdf4" stroke="#073042" stroke-width="3"/>
      <rect x="179" y="26" width="96" height="168" rx="16" fill="var(--sky)" />
      <circle cx="227" cy="35" r="3" fill="#073042" />
      <circle class="sun" cx="239" cy="81" r="23" fill="#ffe165" />
      <path class="moon" d="M247 56a24 24 0 1 0 13 38 26 26 0 0 1-13-38Z" fill="#fff1a3"/>
      <path d="M179 114q24-33 52-6l44 36v34q0 16-16 16h-64q-16 0-16-16Z" fill="#00a96c" />
      <path d="M179 156q17-26 46-22 12-33 50-35v79q0 16-16 16h-64q-16 0-16-16Z" fill="#3ddc84" />
      <path d="M198 93q1-6 7-6 1-11 12-11 9 0 11 9 9-1 11 8Z" fill="#fff" />
      <path d="M213 186h28" stroke="#073042" stroke-width="3" stroke-linecap="round" />
    </g>
    <g stroke="#073042" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-10 136 170)">
      <rect x="97" y="140" width="81" height="58" rx="18" fill="#073042" />
      <rect x="93" y="136" width="81" height="58" rx="18" fill="#ffdc58" />
      <path d="m119 156-10 9 10 9m29-18 10 9-10 9m-10-22-9 26" stroke-width="5" />
    </g>
    <path d="M302 25q0 21 21 21-21 0-21 21 0-21-21-21 21 0 21-21Z" fill="#ffdc58" stroke="#073042" stroke-width="2.5" stroke-linejoin="round" />
    <path d="M34 60q0 13 13 13-13 0-13 13 0-13-13-13 13 0 13-13Zm271 79q0 15 15 15-15 0-15 15 0-15-15-15 15 0 15-15Z" fill="var(--orbit)" />
    <circle cx="67" cy="188" r="6" fill="#4285f4"/><circle cx="325" cy="110" r="4" fill="#00ad70"/>
  </svg>
</template>

<style scoped>
svg {
  --splash: #9aebba;
  --orbit: #087952;
  --sky: #9fdcff;
  display: block;
}

.moon, .ion-palette-dark .sun {
  display: none;
}

.ion-palette-dark svg {
  --splash: #206852;
  --orbit: #96f2c7;
  --sky: #344f93;
}

.ion-palette-dark .moon {
  display: inline;
}
</style>
