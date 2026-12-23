// Hand-drawn Risograph Folk SVG Illustrations for the New Year Poster Skin
window.PosterArt = (() => {
  'use strict';

  const persimmonLeft = `
    <svg class="ny-art-persimmon is-left" viewBox="0 0 64 58" fill="none" aria-hidden="true">
      <path d="M12 31C10 19 20 12 33 12C47 12 56 20 55 33C54 45 43 51 30 50C18 49 13 42 12 31Z" fill="#6C2520" transform="translate(2.5 3)"/>
      <path d="M11 30C9.5 18 19.5 11 32.5 11C46.5 11 55.5 19 54.5 32C53.5 44 42.5 50 29.5 49C17.5 48 12.5 41 11 30Z" fill="#F4AE26"/>
      <path d="M18 35C20 41 26 44 33 44" stroke="#E08B18" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M33 9C30 9 25 11 24 15C28 16 31 15 34 18C36 15 41 16 44 13C42 10 37 9 33 9Z" fill="#7C8D43"/>
      <path d="M33 12C33 8 35 5 37 4" stroke="#6C2520" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`;

  const persimmonRight = `
    <svg class="ny-art-persimmon is-right" viewBox="0 0 60 56" fill="none" aria-hidden="true">
      <path d="M11 30C10 19 18 12 30 11C43 10 51 18 50 30C49 41 40 47 28 47C17 47 12 40 11 30Z" fill="#6C2520" transform="translate(2 2.5)"/>
      <path d="M10 29C9 18 17 11 29 10C42 9 50 17 49 29C48 40 39 46 27 46C16 46 11 39 10 29Z" fill="#F4AE26"/>
      <path d="M27 8C23 9 19 12 19 15C23 16 26 15 28 18C31 15 36 16 39 12C36 9 31 8 27 8Z" fill="#7C8D43"/>
      <path d="M28 11C27 7 25 5 23 4" stroke="#6C2520" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`;

  const waveLeft = `
    <svg class="ny-art-wave is-left" viewBox="0 0 36 96" fill="none" aria-hidden="true">
      <path d="M5 6C7 19 14 26 16 38C18 50 24 57 27 70C29 79 32 84 33 91" stroke="#FAF2E2" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`;

  const waveRight = `
    <svg class="ny-art-wave is-right" viewBox="0 0 36 96" fill="none" aria-hidden="true">
      <path d="M31 6C28 18 25 27 23 39C21 50 14 60 11 72C9 80 6 85 4 91" stroke="#FAF2E2" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`;

  const asteriskFlower = `
    <svg class="ny-art-asterisk" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M14 3V25M4 9L24 19M24 9L4 19" stroke="#F5EC9B" stroke-width="3" stroke-linecap="round"/>
    </svg>`;

  const goldStar = `
    <svg class="ny-art-star" viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <path d="M13 2C14.5 9 17 11.5 24 13C17 14.5 14.5 17 13 24C11.5 17 9 14.5 2 13C9 11.5 11.5 9 13 2Z" fill="#F4AE26"/>
    </svg>`;

  const springCoil = `
    <svg class="ny-art-coil" viewBox="0 0 110 28" fill="none" aria-hidden="true">
      <path d="M4 18C14 8 26 8 28 17C29 22 23 24 21 19C19 13 33 6 47 15C56 21 63 21 68 15C73 9 86 8 105 21" stroke="#E84C24" stroke-width="3" stroke-linecap="round"/>
    </svg>`;

  const mahjongFa = `
    <svg class="ny-art-folk" viewBox="0 0 96 100" fill="none" aria-hidden="true">
      <path d="M14 24C14 16 24 11 44 11L66 15L66 84L38 89C21 88 14 82 14 72Z" fill="#6C2520"/>
      <path d="M34 21C34 14 41 11 55 11C71 11 82 15 82 24V76C82 85 71 91 55 91C41 91 34 86 34 77Z" fill="#F5B829"/>
      <path d="M39 24C39 18 45 16 57 16C69 16 76 19 76 26V74C76 81 69 85 57 85C45 85 39 81 39 74Z" stroke="#E08E16" stroke-width="2" stroke-dasharray="18 4"/>
      <text x="58" y="64" text-anchor="middle" fill="#FAF2E2" font-family="'Noto Serif SC','Songti SC',serif" font-weight="900" font-size="34" transform="rotate(-4 58 54)">發</text>
    </svg>`;

  const luckyCarp = `
    <svg class="ny-art-folk" viewBox="0 0 132 94" fill="none" aria-hidden="true">
      <ellipse cx="105" cy="24" rx="18" ry="10" fill="#F5B829" transform="rotate(14 105 24)"/>
      <path d="M90 21C92 31 101 37 114 35C121 34 125 29 124 23" fill="#F4A522"/>
      <ellipse cx="106" cy="19" rx="9" ry="5" fill="#6C2520" transform="rotate(14 106 19)"/>
      <ellipse cx="106" cy="18" rx="7.5" ry="4" fill="#F7CE46" transform="rotate(14 106 18)"/>
      <path d="M36 28C41 14 52 10 62 18C68 15 76 18 81 26L42 35Z" fill="#F5B829"/>
      <path d="M88 47C102 36 117 40 124 54C114 53 107 56 104 61C111 66 116 74 114 84C99 81 90 71 87 57Z" fill="#E54924"/>
      <path d="M94 53C104 51 112 63 113 82C101 79 93 69 90 57Z" fill="#F5B829"/>
      <path d="M12 64C14 44 33 28 57 29C76 30 88 41 90 52C85 67 66 77 45 76C27 75 15 70 12 64Z" fill="#F5B829"/>
      <path d="M12 64C13 49 23 38 36 34C40 46 39 61 32 74C21 72 14 68 12 64Z" fill="#E54924"/>
      <circle cx="24" cy="56" r="5" fill="#FAF2E2"/>
      <circle cx="24" cy="56" r="2.8" fill="#1E5C7B"/>
      <path d="M47 41C51 44 51 49 47 52M58 39C62 42 62 47 58 50M69 42C73 45 73 50 69 53M51 55C55 58 55 63 51 66M63 54C67 57 67 62 63 65" stroke="#6C2520" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`;

  const fortuneCylinder = `
    <svg class="ny-art-folk" viewBox="0 0 98 110" fill="none" aria-hidden="true">
      <path d="M6 94C6 88 12 85 17 86C20 81 29 81 32 87C37 87 41 91 40 95H6Z" fill="#E54924"/>
      <path d="M31 58L19 32C17 26 21 20 27 21C32 22 36 27 39 35L45 55Z" fill="#6C2520" stroke="#F4AE26" stroke-width="2.4"/>
      <path d="M61 56L65 26C66 19 72 16 77 19C81 22 81 28 78 36L71 57Z" fill="#6C2520" stroke="#F4AE26" stroke-width="2.4"/>
      <path d="M41 56L37 22C36 13 44 7 52 8C60 9 65 16 63 25L59 56Z" fill="#6C2520" stroke="#F4AE26" stroke-width="2.6"/>
      <circle cx="50" cy="27" r="8.5" fill="#FAF2E2"/>
      <text x="50" y="31" text-anchor="middle" fill="#6C2520" font-family="'Noto Serif SC',serif" font-weight="900" font-size="11">吉</text>
      <path d="M26 57L75 53L80 67L29 72Z" fill="#F5B829"/>
      <path d="M32 71L76 67L72 99L41 102Z" fill="#6C2520"/>
      <path d="M44 71L49 101M63 68L61 99" stroke="#AC433A" stroke-width="2"/>
    </svg>`;

  const clayPot = `
    <svg class="ny-art-folk" viewBox="0 0 104 88" fill="none" aria-hidden="true">
      <path d="M36 18C34 11 40 8 38 3M53 16C51 9 57 6 55 2M69 19C67 13 72 10 71 5" stroke="#AC433A" stroke-opacity="0.45" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M18 42H86L80 73C78 80 67 84 52 84C37 84 26 80 24 73Z" fill="#6C2520" transform="translate(2 3)"/>
      <path d="M18 41H86L80 71C78 78 67 82 52 82C37 82 26 78 24 71Z" fill="#F5B829"/>
      <path d="M11 43C11 39 15 37 20 38L84 38C89 37 93 39 93 43C93 47 89 48 84 48H20C15 48 11 47 11 43Z" fill="#E54924"/>
      <path d="M24 37C28 26 39 22 52 22C65 22 76 26 80 37Z" fill="#F7CE46"/>
      <ellipse cx="52" cy="21" rx="9" ry="4.5" fill="#6C2520"/>
    </svg>`;

  const noodleBowl = `
    <svg class="ny-art-folk" viewBox="0 0 104 88" fill="none" aria-hidden="true">
      <path d="M22 44H84C83 66 70 79 53 79C36 79 23 66 22 44Z" fill="#6C2520" transform="translate(3 3)"/>
      <path d="M30 22L88 12M32 29L90 21" stroke="#6C2520" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M36 22C34 31 37 37 35 45M45 20C43 30 46 36 44 45M54 19C52 29 55 36 53 45" stroke="#F4AE26" stroke-width="3" stroke-linecap="round"/>
      <path d="M20 44H86C85 66 71 78 53 78C35 78 21 66 20 44Z" fill="#F5B829"/>
      <path d="M25 53H81" stroke="#E54924" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="39" y="77" width="28" height="5" rx="2" fill="#6C2520"/>
    </svg>`;

  const blueSwallow = `
    <svg class="ny-art-swallow" viewBox="0 0 88 58" fill="none" aria-hidden="true">
      <path d="M12 37C20 33 28 33 36 37L62 11C67 7 73 10 70 16L54 36L82 39C85 40 84 44 79 44L52 44L78 51C81 52 79 55 74 54L43 47C31 49 21 46 15 40L6 39L12 37Z" fill="#1E5C7B"/>
      <path d="M15 20L32 34L25 38L11 23Z" fill="#1E5C7B"/>
      <path d="M40 38L58 21L52 37Z" fill="#FAF2E2"/>
      <circle cx="19" cy="37" r="2" fill="#FAF2E2"/>
    </svg>`;

  const CHAPTER_ILLUST = {
    主菜: luckyCarp,
    配菜: mahjongFa,
    主食: noodleBowl,
    汤羹: clayPot,
    早餐: noodleBowl,
    点心: persimmonLeft,
    酱料: clayPot,
    抹酱: persimmonRight,
    饮品: clayPot,
  };

  function forCategory(cat) {
    return CHAPTER_ILLUST[cat] || mahjongFa;
  }

  return {
    persimmonLeft,
    persimmonRight,
    waveLeft,
    waveRight,
    asteriskFlower,
    goldStar,
    springCoil,
    mahjongFa,
    luckyCarp,
    fortuneCylinder,
    clayPot,
    noodleBowl,
    blueSwallow,
    forCategory,
  };
})();
