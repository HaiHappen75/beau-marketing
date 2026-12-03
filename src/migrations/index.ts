import * as migration_20260622_084426_initial from './20260622_084426_initial';
import * as migration_20260804_104649_widerruf_agb from './20260804_104649_widerruf_agb';
import * as migration_20260923_141629_redesign_fundament from './20260923_141629_redesign_fundament';
import * as migration_20260923_155007_agentur_seiten from './20260923_155007_agentur_seiten';
import * as migration_20260923_163024_referenzen_ueber_uns from './20260923_163024_referenzen_ueber_uns';
import * as migration_20260923_165405_ratgeber from './20260923_165405_ratgeber';
import * as migration_20260923_174217_landingpages from './20260923_174217_landingpages';
import * as migration_20261005_112729_gastgeber_angebot from './20261005_112729_gastgeber_angebot';
import * as migration_20261105_074118_gastgeber_bereich from './20261105_074118_gastgeber_bereich';
import * as migration_20261203_122109_regionsseiten_welle_1 from './20261203_122109_regionsseiten_welle_1';

export const migrations = [
  {
    up: migration_20260622_084426_initial.up,
    down: migration_20260622_084426_initial.down,
    name: '20260622_084426_initial',
  },
  {
    up: migration_20260804_104649_widerruf_agb.up,
    down: migration_20260804_104649_widerruf_agb.down,
    name: '20260804_104649_widerruf_agb',
  },
  {
    up: migration_20260923_141629_redesign_fundament.up,
    down: migration_20260923_141629_redesign_fundament.down,
    name: '20260923_141629_redesign_fundament',
  },
  {
    up: migration_20260923_155007_agentur_seiten.up,
    down: migration_20260923_155007_agentur_seiten.down,
    name: '20260923_155007_agentur_seiten',
  },
  {
    up: migration_20260923_163024_referenzen_ueber_uns.up,
    down: migration_20260923_163024_referenzen_ueber_uns.down,
    name: '20260923_163024_referenzen_ueber_uns',
  },
  {
    up: migration_20260923_165405_ratgeber.up,
    down: migration_20260923_165405_ratgeber.down,
    name: '20260923_165405_ratgeber',
  },
  {
    up: migration_20260923_174217_landingpages.up,
    down: migration_20260923_174217_landingpages.down,
    name: '20260923_174217_landingpages',
  },
  {
    up: migration_20261005_112729_gastgeber_angebot.up,
    down: migration_20261005_112729_gastgeber_angebot.down,
    name: '20261005_112729_gastgeber_angebot',
  },
  {
    up: migration_20261105_074118_gastgeber_bereich.up,
    down: migration_20261105_074118_gastgeber_bereich.down,
    name: '20261105_074118_gastgeber_bereich',
  },
  {
    up: migration_20261203_122109_regionsseiten_welle_1.up,
    down: migration_20261203_122109_regionsseiten_welle_1.down,
    name: '20261203_122109_regionsseiten_welle_1'
  },
];
