// Ícones em SVG (24x24). ic('dano') devolve um elemento pronto.
import { h } from './dom.js';

const D = {
  // runas
  porrada: '<path d="M5 9c0-4 3-7 8-7 6 0 9 4 9 9 0 4-2 6-4 7v4H7v-5c-3-1-5-3-5-5 0-2 1-3 3-3z"/><path d="M5 9c3 0 5 1 5 4M7 18h11" stroke="#0007" stroke-width="1.600" fill="none"/>',
  pressa: '<path d="M2 8h6l3 4 10 3c2 1 2 5 0 5H3c-1 0-1-1-1-2z"/><path d="M12 3h9v2h-9zM15 7h7v2h-7z" opacity=".6"/>',
  furar: '<path d="M1 8h7v8H1zM8 6l15 6L8 18z"/><path d="m11 7.500-2 9.500M15 9l-1.500 6.500" stroke="#0007" stroke-width="1.500"/>',
  boca: '<path d="M12 3c7 0 11 4 11 9s-4 9-11 9S1 17 1 12s4-9 11-9z"/><path d="M12 6.500c5 0 8 2.500 8 5.500s-3 5.500-8 5.500S4 15 4 12s3-5.500 8-5.500z" fill="#000a"/><path d="M7 7.500h3v3H7zM14 7.500h3v3h-3zM10.500 14h3v3h-3z"/>',
  rajada: '<path d="M2 10c0-3 1-5 2.500-7C6 5 7 7 7 10v9H2zM9.500 7c0-3 1-4.500 2.500-6 1.500 1.500 2.500 3 2.500 6v12h-5zM17 10c0-3 1-5 2.500-7C21 5 22 7 22 10v9h-5zM2 20.500h20v2H2z"/>',
  foco: '<path d="M12 4c6 0 9 4 11 8-2 4-5 8-11 8S3 16 1 12c2-4 5-8 11-8z"/><circle cx="12" cy="12" r="5.500" fill="#fff9"/><circle cx="12" cy="12" r="3" fill="#000c"/>',
  balao: '<path d="M12 1c5 0 8 4 8 8 0 5-4 8-7 9l1.500 2h-5L11 18c-3-1-7-4-7-9 0-4 3-8 8-8z"/><path d="M12 20c0 2 2 1.500 1 3.500" stroke="currentColor" stroke-width="1.200" fill="none"/><ellipse cx="9" cy="7" rx="1.600" ry="2.600" fill="#fff9"/>',
  onda: '<path d="M1 17C5 17 5 5 10 5s4 12 8 12c2 0 3-2 5-5v4c-1 3-3 5-5 5-6 0-5-12-8-12S7 21 1 21z"/><path d="M12 1h8v5h-8z" opacity=".7"/>',
  soluco: '<path d="M4 20h16v3H4zM5 15l14 2v2L5 17zM5 10l14 2v2L5 12z" opacity=".75"/><circle cx="12" cy="5.500" r="5"/><path d="M9.500 4h1.500v2H9.500zM13 4h1.500v2H13z" fill="#000b"/>',
  trambolho: '<path d="M9 7a3.500 3.500 0 1 1 6 0h3l5 15H1L6 7zm3-3.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3z" fill-rule="evenodd"/><path d="M8 12h8v2h-3v5h-2v-5H8z" fill="#0009"/>',
  coquinho: '<circle cx="12" cy="13" r="10"/><path d="M8 5 6 1M12 3V0M16 5l2-4" stroke="currentColor" stroke-width="1.600"/><circle cx="9" cy="11" r="1.700" fill="#000a"/><circle cx="15" cy="11" r="1.700" fill="#000a"/><circle cx="12" cy="16" r="1.900" fill="#000a"/>',
  brasa: '<path d="M12 1c1 5 7 8 7 14a7 7 0 0 1-14 0c0-3 1-4 2.500-6 0 2 1 3 2 3 1-4 0-7 2.500-11z"/><path d="M12 13c1 2 3 3 3 5.500a3 3 0 0 1-6 0C9 16 11 15 12 13z" fill="#fff8"/>',
  catapora: '<circle cx="12" cy="12" r="10.500"/><g fill="#0008"><circle cx="8" cy="8" r="2.200"/><circle cx="15.500" cy="6.500" r="1.500"/><circle cx="17" cy="13" r="2.300"/><circle cx="7" cy="15.500" r="1.700"/><circle cx="12.500" cy="18" r="1.900"/><circle cx="12" cy="12" r="1.200"/></g>',
  cutucao: '<path d="M1 8h6l2-2h11c3 0 3 4 0 4h-6c4 0 4 3.500 1 3.500 3 0 2.500 3.500 0 3.500 2 0 2 3-1 3H7l-2-2H1z"/>',
  eco: '<circle cx="5" cy="12" r="3.500"/><path d="M10 5c4 4 4 10 0 14l2 1.500c5-5 5-12 0-17z"/><path d="M15 2c6 6 6 14 0 20l2 1c7-7 7-15 0-22z" opacity=".55"/>',
  chilique: '<circle cx="12" cy="14" r="9.500"/><path d="m5 10 5 2.500M19 10l-5 2.500" stroke="#000b" stroke-width="2"/><path d="M8 19c2-3 6-3 8 0z" fill="#000b"/><path d="M5 4 3 0M19 4l2-4M12 3V0" stroke="currentColor" stroke-width="2"/>',
  cotovelo: '<path d="M12 21C5 16 1 12 1 7.500 1 4 4 2 6.500 2 9 2 11 3.500 12 5.500 13 3.500 15 2 17.500 2 20 2 23 4 23 7.500 23 12 19 16 12 21z"/><path d="m12 5-2.500 4 4.500 2.500-3.500 3.500 1.500 5" stroke="#000b" stroke-width="1.800" fill="none"/>',
  fermento: '<path d="M4 13h16l-2 9H6z"/><path d="M12 3c3-2 6 0 6 3 4 0 5 6 1 6H5c-4 0-3-6 1-6 0-3 3-5 6-3z" opacity=".8"/><circle cx="12" cy="2.500" r="1.800"/>',
  testada: '<path d="M12 3c6 0 9 4 9 9v8h-6v-6H9v6H3v-8c0-5 3-9 9-9z"/><path d="M11 0h2v5h-2z"/><path d="M5 12h14v2H5z" fill="#0006"/>',
  troco: '<path d="M2 9h12a5 5 0 0 1 0 10H7v-3h7a2 2 0 0 0 0-4H7v4L0 10.500 7 5v4z"/><circle cx="19" cy="6" r="4"/>',
  sangue: '<path d="M1 5l10 4v5c-3 3-8 2-10-2zM23 5l-10 4v5c3 3 8 2 10-2z"/><circle cx="6.500" cy="11" r="1.600" fill="#000b"/><circle cx="17.500" cy="11" r="1.600" fill="#000b"/><path d="M6.500 17c1 2 1.500 2.500 1.500 3.500a1.500 1.500 0 0 1-3 0c0-1 .500-1.500 1.500-3.500z"/>',
  casca: '<path d="M2 17C2 9 6 5 12 5s10 4 10 12z"/><path d="M1 18h22v2.500H1z"/><path d="m12 7 4 3-1.500 5h-5L8 10z" fill="#0006"/><path d="m5 7-2-4 5 2zM19 7l2-4-5 2zM12 4l-1.500-4h3z"/>',
  surto: '<path d="M12 1a11 11 0 1 1-11 11h3a8 8 0 1 0 8-8 6 6 0 1 0 6 6h-3a3 3 0 1 1-3-3 1 1 0 1 1-1 1h3a4 4 0 1 0-2 3.500 4 4 0 0 0 6-3.500A9 9 0 0 0 12 1z" fill-rule="evenodd"/>',
  // dinheiro da partida, joias e trecos da lojinha
  cristal: '<path d="m12 0 7 8-7 16L5 8z"/><path d="m12 0 2.500 8L12 24z" fill="#fff6"/>',
  joia: '<path d="M6 3h12l5 6-11 13L1 9z"/><path d="m6 3 3 6h6l3-6M1 9h22M9 9l3 13 3-13" stroke="#0006" stroke-width="1.200" fill="none"/>',
  runa: '<path d="m12 0 9 5.500v13L12 24l-9-5.500v-13z"/><path d="M12 5v14M12 9l4.500-3M12 9 7.500 6M12 15l4.500 3M12 15l-4.500 3" stroke="#000a" stroke-width="2" fill="none"/>',
  rolima: '<path d="M1 9h19l3 4H1z"/><circle cx="6" cy="17" r="4"/><circle cx="17" cy="17" r="4"/><circle cx="6" cy="17" r="1.500" fill="#0009"/><circle cx="17" cy="17" r="1.500" fill="#0009"/><path d="M3 4h4v5H3z" opacity=".7"/>',
  balanca: '<path d="M11 1h2v3h8v2h-2l4 8c0 3-7 3-7 0l3-8h-6v14h5v3H6v-3h5V6H5l3 8c0 3-7 3-7 0l4-8H3V4h8z"/>',
  coxinha: '<path d="M12 1c1 5 8 9 8 15 0 4-3 7-8 7s-8-3-8-7c0-6 7-10 8-15z"/><path d="M8 14c0 3 1 4 3 5" stroke="#fff9" stroke-width="1.800" fill="none"/>',
  escopeta: '<path d="M1 9h21v2H11v3H8l-4 5H1l3-7H1zM12 12h8v2h-8z"/>',
  bazuca: '<path d="M1 8h14v7H1zM15 6l4 2v7l-4 2zM20 10h3v3h-3zM5 15h3v5H5zM10 15h2v3h-2zM7 5h5v2H7z"/>',
  serras: '<path d="m12 1 2 4 4-2v4l4 1-2 4 3 3-4 2v4l-4-1-3 3-3-3-4 1v-4l-4-2 3-3-2-4 4-1V3l4 2z"/><circle cx="12" cy="12" r="3.4" fill="#0008"/>',
  drone: '<path d="M12 9c3 0 5 3 5 6s-2 7-5 7-5-4-5-7 2-6 5-6z"/><path d="M10 9C6 3 2 3 1 6s3 6 8 5zM14 9c4-6 8-6 9-3s-3 6-8 5z" opacity=".6"/><circle cx="12" cy="6" r="2.6"/>',
  gelo: '<path d="M11 1h2v5l3-2 1 2-4 3v2l2-1 .5-5 2 .3-.4 3.5L22 6l1 2-4.500 2.500 3.500 1.500-.8 2-4.700-2-2 1 2 1 4.700-2 .8 2-3.500 1.500L23 17l-1 2-4.900-2.800.4 3.500-2 .3-.5-5-2-1v2l4 3-1 2-3-2v5h-2v-5l-3 2-1-2 4-3v-2l-2 1-.5 5-2-.3.4-3.500L2 19l-1-2 4.500-2.500L2 13l.8-2 4.700 2 2-1-2-1-4.700 2L2 11l3.500-1.500L1 8l1-2 4.900 2.800L6.500 5.300l2-.3.5 5 2 1V9L7 6l1-2 3 2z"/>',
  raio: '<path d="M14 1 4 14h6l-2 9 11-14h-7z"/>',
  laser: '<path d="M2 9h6v6H2z"/><path d="M9 11h14v2H9z"/><path d="M11 7h9v1.500h-9zM11 15.500h9V17h-9z" opacity=".5"/>',
  bumerangue: '<path d="M3 3c9-1 17 5 18 17 0 2-3 2-4 0C15 13 11 10 4 8 1 7 1 3 3 3z"/>',
  bolhas: '<circle cx="9" cy="14" r="8"/><circle cx="19" cy="7" r="4.500"/><circle cx="19.500" cy="18" r="3"/><circle cx="6.500" cy="11.500" r="2.200" fill="#fff9"/><circle cx="17.500" cy="5.500" r="1.200" fill="#fff9"/>',
  galinha: '<path d="M8 3c1-2 3-2 3 0 1-2 3-1 3 1 2 1 3 3 3 5 3 0 6-1 6-4 1 8-2 15-9 15v3h-2v-3h-2v3H8v-3c-4-1-6-5-5-9L0 10l3.500-3C4 5 6 3 8 3z"/><circle cx="8" cy="7.500" r="1.300" fill="#000b"/>',
  estrelas: '<path d="m15 1 2 5 5 .5-4 3.500 1.300 5L15 12.200 10.700 15 12 10 8 6.500 13 6z"/><path d="M9 14 1 23l10-6zM6 9l-5 6 6-3zM15 16l-5 7 7-5z" opacity=".7"/>',
  chinelo: '<path d="M8 1c5 0 7 4 7 9 0 4 2 5 2 9 0 3-2 4-5 4s-5-2-5-6c0-3-3-5-3-9 0-4 1-7 4-7z"/><path d="M9 4c-1 3-3 5-5 6l1 2c2-1 4-3 5-5 1 2 3 4 5 4v-2C12 9 10 7 9 4z" fill="#0008"/>',
  grito: '<circle cx="8" cy="12" r="7.500"/><ellipse cx="9" cy="15" rx="2.500" ry="3" fill="#000a"/><path d="M4 9h3v2H4zM9 9h3v2H9z" fill="#000a"/><path d="M17 6c3 3 3 9 0 12l1.500 1.500c4-4 4-11 0-15zM20.500 3 19.300 4.200" opacity=".7"/><path d="M20 2.500c5 5 5 14 0 19l1.500 1.500c6-6 6-16 0-22z" opacity=".45"/>',
  arcoiris: '<path d="M0 19a12 12 0 0 1 24 0h-3a9 9 0 0 0-18 0z"/><path d="M4 19a8 8 0 0 1 16 0h-2.500a5.500 5.500 0 0 0-11 0z" opacity=".65"/><path d="M8 19a4 4 0 0 1 8 0z" opacity=".35"/>',
  buraco: '<path d="M12 1c7 0 11 5 11 10 0 3-2 6-5 6 2-2 2-5 1-7-1-4-5-6-9-5 0-2 1-4 2-4zM12 23C5 23 1 18 1 13c0-3 2-6 5-6-2 2-2 5-1 7 1 4 5 6 9 5 0 2-1 4-2 4z"/><circle cx="12" cy="12" r="4"/>',
  segredo: '<path d="M12 1c4 0 7 3 7 6.500S16.500 12 14 13.500V16h-4v-4.500C13 10 14.500 9 14.500 7.500S13.500 5 12 5 9.500 6 9.500 8h-4C5.500 4 8 1 12 1zM10 18h4v4.500h-4z"/>',
  // atributos
  dano: '<path d="M22 2v5L11 18l-2 0-3 4-4-4 4-3 0-2L17 2z"/><path d="m5 11 8 8-2 2-8-8z"/>',
  cad: '<path d="m2 4 9 8-9 8zM12 4l9 8-9 8z"/>',
  crit: '<path d="M11 1h2v4a7 7 0 0 1 6 6h4v2h-4a7 7 0 0 1-6 6v4h-2v-4a7 7 0 0 1-6-6H1v-2h4a7 7 0 0 1 6-6zm1 6.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9z" fill-rule="evenodd"/><circle cx="12" cy="12" r="2"/>',
  critD: '<path d="M12 2c6 0 9 4 9 8 0 3-1 5-3 6v4c0 1-1 2-2 2H8c-1 0-2-1-2-2v-4c-2-1-3-3-3-6 0-4 3-8 9-8z"/><path d="M8 9a2 2.500 0 1 0 0 5 2 2.500 0 0 0 0-5zm8 0a2 2.500 0 1 0 0 5 2 2.500 0 0 0 0-5zm-4 5-1.500 3h3z" fill="#0009"/>',
  tam: '<path d="M2 2h8L7 5l4 4-2 2-4-4-3 3zM22 22h-8l3-3-4-4 2-2 4 4 3-3zM22 2v8l-3-3-4 4-2-2 4-4-3-3zM2 22v-8l3 3 4-4 2 2-4 4 3 3z"/>',
  vida: '<path d="M12 21C5 16 1 12 1 7.500 1 4 4 2 6.500 2 9 2 11 3.500 12 5.500 13 3.500 15 2 17.500 2 20 2 23 4 23 7.500 23 12 19 16 12 21z"/>',
  regen: '<path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/>',
  arm: '<path d="M12 1 21 4v7c0 6-4 10-9 12-5-2-9-6-9-12V4z"/><path d="M12 4v16c-4-2-6-5-6-9V6z" fill="#0004"/>',
  sorte: '<path d="M12 11C8 3 1 5 3 9c1 2 5 3 9 2zM12 11c4-8 11-6 9-2-1 2-5 3-9 2zM12 11c-8 0-9 7-5 7 3 0 5-4 5-7zM12 11c8 0 9 7 5 7-3 0-5-4-5-7z"/><path d="M11.200 12h1.600c0 4 1 7 3 10h-2c-2-3-2.600-6-2.600-10z"/>',
  ouro: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="7.500" fill="#0003"/><path d="M9 6.500h4.200a3.600 3.600 0 0 1 0 7.200h-1.700v3.800H9zm2.500 2.200v2.800h1.500a1.400 1.400 0 0 0 0-2.800z" fill-rule="evenodd"/>',
  xp: '<path d="M2 4c4-1 7-1 9 1v16c-2-2-5-2-9-1zM22 4c-4-1-7-1-9 1v16c2-2 5-2 9-1z"/>',
  troca: '<path d="M12 3a9 9 0 0 1 8 5l3-1-2 8-7-4 3-1a6 6 0 0 0-11 1L3 10a9 9 0 0 1 9-7zM12 21a9 9 0 0 1-8-5l-3 1 2-8 7 4-3 1a6 6 0 0 0 11-1l3 1a9 9 0 0 1-9 7z"/>',
  ult: '<path d="m12 1 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"/>',
  // relíquias
  polvora: '<circle cx="10" cy="14" r="8.500"/><path d="m15 6 3-3 2 2-3 3zM20 1l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>',
  vampiro: '<path d="M1 5c7 3 15 3 22 0-1 6-3 8-5 9l-2 7-3-7h-2l-3 7-2-7C4 13 2 11 1 5z"/>',
  fenix: '<path d="M12 1c1 5 7 7 7 14 0 5-3 8-7 8s-7-3-7-8c0-3 2-5 3-7 1 2 2 3 3 3 1-3 0-6 1-10z"/><path d="M12 13c1 2 3 3 3 5.500S13.700 22 12 22s-3-1-3-3.500S11 15 12 13z" fill="#0005"/>',
  porquinho: '<path d="M4 9 3 5l5 2c5-2 11-1 13 4h2v4h-2c-1 2-2 3-3 3v3h-4v-2H9v2H5v-4c-2-1-3-2-3-4H1v-3h1z"/><circle cx="8" cy="11" r="1.300" fill="#000a"/>',
  dado: '<path d="M3 3h18v18H3z"/><g fill="#000b"><circle cx="7.500" cy="7.500" r="1.800"/><circle cx="16.500" cy="7.500" r="1.800"/><circle cx="12" cy="12" r="1.800"/><circle cx="7.500" cy="16.500" r="1.800"/><circle cx="16.500" cy="16.500" r="1.800"/></g>',
  cafe: '<path d="M3 9h14v2h3a3 3 0 0 1 0 7h-3.500c-1 2-2 3-4 3h-5c-3 0-4.500-3-4.500-6zm14 4v3h2.500a1.500 1.500 0 0 0 0-3zM6 2h2v5H6zM11 1h2v6h-2z"/>',
  halter: '<path d="M1 9h2V6h4v5h10V6h4v3h2v6h-2v3h-4v-5H7v5H3v-3H1z"/>',
  espelho: '<path d="M12 1c5 0 7 4 7 8s-2 8-6 8v6h-2v-6c-4 0-6-4-6-8s2-8 7-8z"/><path d="m10 3-3 8 4-2-2 6 6-8-4 1z" fill="#0006"/>',
  escudo: '<circle cx="12" cy="12" r="10.500"/><circle cx="12" cy="12" r="7.500" fill="#0004"/><circle cx="12" cy="12" r="3"/>',
  geladeira: '<path d="M5 1h14v8H5zM5 10h14v12H5z"/><path d="M7 3h1.500v4H7zM7 12h1.500v6H7z" fill="#0008"/>',
  megafone: '<path d="M2 9h5l12-6v18L7 15v6H4v-6H2zM20 9c3 0 3 6 0 6z"/>',
  colete: '<path d="M7 2 3 5v17h8V9zM17 2l4 3v17h-8V9zM9 2h6l-3 5z"/>',
  pimenta: '<path d="M14 5c0-2 1-4 4-4l1 2c-2 0-2 1-2 2 4 1 5 4 4 8-2 6-9 9-18 9 7-3 6-8 7-13 0-2 2-4 4-4z"/>',
  furadeira: '<path d="M2 5h12v7H9l2 9H5L4 12H2zM15 7h3v3h-3zM19 8l4 .5-4 .5z"/>',
  perigo: '<path d="M12 1c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 1-3 0-6 2-10z"/><path d="M12 13c1 2 2.5 2.6 2.5 4.4a2.5 2.5 0 0 1-5 0C9.5 15.6 11 15 12 13z" fill="#000a"/>',
  algoz: '<path d="m4 1 4 4 4-4 4 4 4-4v7H4z"/><path d="M12 9c5 0 8 2 8 6 0 2-1 3-3 4v4H7v-4c-2-1-3-2-3-4 0-4 3-6 8-6z"/><path d="M8 14h3v3H8zM13 14h3v3h-3z" fill="#000a"/>',
  // rebirth
  estrela: '<path d="m12 1 3.200 7.300 7.800.8-5.900 5.200 1.700 7.700L12 18l-6.800 4 1.700-7.700L1 9.100l7.800-.8z"/>',
  comeco: '<path d="m2 6 9-3 5 15-9 3z" opacity=".6"/><path d="M12 4h10v17H12z"/><path d="m17 8 1.500 3 3 .5-2 2 .5 3-3-1.500-3 1.500.5-3-2-2 3-.5z" fill="#0007"/>',
  slotArma: '<path d="M8 5a4 4 0 0 1 8 0c3 1 4 3 4 6v11H4V11c0-3 1-5 4-6zm2 0h4a2 2 0 0 0-4 0z"/><path d="M7 13h10v5H7z" fill="#0006"/>',
  slotLivro: '<path d="M2 3h4v18H2zM7 5h4v16H7zM12 3h4v18h-4zM17.500 5l4-1 2 16-4 1z"/>',
  heranca: '<path d="m2 6 5 5 5-8 5 8 5-5-2 12H4zM4 19h16v3H4z"/>',
  reliquia: '<path d="M6 3h12l5 6-11 13L1 9z"/><path d="m6 3 3 6-8 0zM12 22 9 9h6z" fill="#0004"/>',
  // itens de chefão
  cabeca: '<path d="M2 18 1 6l6 4 5-8 5 8 6-4-1 12zM3 20h18v2H3z"/>',
  corpo: '<path d="M8 2 1 6l2 7 3-1v10h12V12l3 1 2-7-7-4c-1 3-7 3-8 0z"/>',
  asas: '<path d="M11 12C9 4 5 2 1 2c0 5 1 8 4 10-2 0-3 0-4 1 1 5 6 8 10 4zM13 12c2-8 6-10 10-10 0 5-1 8-4 10 2 0 3 0 4 1-1 5-6 8-10 4z"/>',
  montaria: '<path d="M8 1h8c4 0 6 4 6 9 0 6-3 10-6 13h-4l1-3c3-2 5-6 5-10 0-3-1-5-3-5H9C7 5 6 7 6 10c0 4 2 8 5 10l1 3H8C5 20 2 16 2 10c0-5 2-9 6-9z"/><g fill="#0007"><circle cx="4" cy="10" r="1"/><circle cx="20" cy="10" r="1"/><circle cx="12" cy="3" r="1"/><circle cx="6" cy="4.500" r="1"/><circle cx="18" cy="4.500" r="1"/><circle cx="5" cy="15" r="1"/><circle cx="19" cy="15" r="1"/></g>',
  mao: '<path d="M15 1c4 0 8 3 8 8l-4-1-3 3-3-3 3-3zM12 9l3 3L5 22c-2 1-4-1-3-3z"/>',
  cadeado: '<path d="M6 10V7a6 6 0 0 1 12 0v3h2v12H4V10zm3 0h6V7a3 3 0 0 0-6 0z" fill-rule="evenodd"/>',
  ajustes: '<path d="M10 1h4l.6 3 2 .9L19.200 3 22 5.800l-1.800 2.600.9 2L24 11v4l-3 .5-.9 2 1.800 2.600-2.800 2.800-2.600-1.800-2 .9L14 24h-4l-.5-3-2-.9-2.600 1.800L2.100 19.100l1.800-2.600-.9-2L0 14v-4l3-.6.9-2L2.100 4.900 4.900 2.100l2.600 1.800 2-.9zm2 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" fill-rule="evenodd"/>',
  // baú e metas
  bau: '<path d="M4 4h16l3 6v11H1V10z" opacity=".55"/><path d="M1 10h22v3h-8v4H9v-4H1zM11 11h2v4h-2z"/>',
  trofeu: '<path d="M6 2h12v2h5c0 6-2 8-6 9-1 2-2 3-4 3v3h4v3H7v-3h4v-3c-2 0-3-1-4-3-4-1-6-3-6-9h5zm0 4H3.200c.3 2.600 1.200 3.800 3 4.500zm12 4.500c1.800-.7 2.700-1.900 3-4.500H18z"/>',
  // tarefas
  alma: '<path d="M12 1c5 2 8 7 8 12 0 6-3 10-8 10s-8-4-8-9c0-4 3-5 4-8 1 2 2 2 2 4 2-3 3-5 2-9z"/><path d="M8.500 13a1.500 2 0 1 0 .1 0zM15.500 13a1.500 2 0 1 0 .1 0z" fill="#000a"/>',
  selo: '<path d="M7 1h10l2 4v14h2v4H3v-4h2V5z"/><path d="m12 5 4 5-4 6-4-6z" fill="#0007"/><path d="M8 17.500h8v1.500H8z" fill="#0007"/>',
  chave: '<path d="M7.500 1a6.500 6.500 0 0 1 6 9L23 19.500V23h-4v-2.500h-2.500V18H14l-4-4.300A6.500 6.500 0 1 1 7.500 1zm-1 3.500a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600z" fill-rule="evenodd"/>',
  lua: '<path d="M15 1a11 11 0 1 0 8 15A9 9 0 0 1 15 1z"/><path d="m18 5 1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1z"/>',
  ovo: '<path d="M12 1c4 0 8 7 8 13a8 9 0 0 1-16 0C4 8 8 1 12 1z"/><path d="M9 8a1.800 2 0 1 0 .1 0zM15 11.500a2 2.200 0 1 0 .1 0zM9.500 16a1.500 1.600 0 1 0 .1 0z" fill="#0006"/>',
  fuga: '<path d="M14 1a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zM8 7l6-.5 3 4 4 .5v2.500l-5-.5-2-2-1.500 4L16 18l-1 5h-3l.8-4-3.800-3-3 4H1v-2.500h3.500L9 10l-3 .8L4.500 14 2 13l2-4.500z"/>',
  arvore: '<path d="M10.500 23c.5-4 .3-6-.5-8C6 15.500 2 14 2 10.500 2 8 3.500 6.500 5.500 6.500 5.500 3.500 8.500 1 12 1s6.500 2.500 6.500 5.500c2 0 3.500 1.500 3.500 4 0 3.500-4 5-8 4.500-.8 2-1 4-.5 8z"/><path d="M12 15V8m0 4 3.500-3M12 13.500 8 10" stroke="#0008" stroke-width="1.500" fill="none"/>',
  // botões
  trocar: '<path d="M16 2l7 6-7 6V10H3V6h13zM8 10 1 16l7 6v-4h13v-4H8z"/>',
  pausa: '<path d="M5 3h5v18H5zM14 3h5v18h-5z"/>',
  voltar: '<path d="M15 3 5 12l10 9 2-2-7-7 7-7z"/>',
  abate: '<path d="M12 2c6 0 9 4 9 8 0 3-1 5-3 6v4c0 1-1 2-2 2H8c-1 0-2-1-2-2v-4c-2-1-3-3-3-6 0-4 3-8 9-8z"/><path d="M8 9a2 2.500 0 1 0 0 5 2 2.500 0 0 0 0-5zm8 0a2 2.500 0 1 0 0 5 2 2.500 0 0 0 0-5z" fill="#0009"/>',
};
const IGUAL = { constelacao: 'estrela', trevo: 'sorte', forca: 'dano', tesouro: 'ouro', vidaMax: 'vida', dadinho: 'dado' };

// Foto 3D dentro da medalha. Quem tira a foto é o visual (main.js liga os dois); sem foto, fica o ícone.
//   nivel: raridade da peça, ou 1 para runa com joia única   brilho: 0 a 4, liga o anel, o halo e os raios da aura
let fotografo = null;
export const usarFotos = (fn) => { fotografo = fn; };
export function foto(tipo, id, nivel = 0, brilho = tipo === 'peca' ? nivel : 0, icone = id) {
  let f = null; try { f = fotografo?.(tipo, id, nivel); } catch (e) { console.warn('sem foto', tipo, id, e); }
  if (!f) return h('span', { class: 'medalha' }, ic(icone));
  return h('span', { class: `medalha foto b${brilho}`, style: f.cores ? `--a:${f.cores[0]};--b:${f.cores[1]}` : '' }, h('img', { src: f.url, alt: '', draggable: 'false' }));
}

export const desenhoDe = (id) => D[id] || D[IGUAL[id]] || D.ult; // o miolo do SVG, para quem pinta em canvas
export const temIcone = (id) => !!(D[id] || D[IGUAL[id]]);
export const ic = (id, cls = '') => h('i', { class: `ic ${cls}`, 'aria-hidden': 'true', html: `<svg viewBox="0 0 24 24" fill="currentColor">${D[id] || D[IGUAL[id]] || D.ult}</svg>` });
