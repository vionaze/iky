import * as migration_20261018_205539_init from './20261018_205539_init';
import * as migration_20261021_133144_editable_content from './20261021_133144_editable_content';
import * as migration_20261021_215800_text_nominations from './20261021_215800_text_nominations';
import * as migration_20261217_180138_add_xilvans_characters from './20261217_180138_add_xilvans_characters';
import * as migration_20261217_193748_remove_extra_stats_metrics from './20261217_193748_remove_extra_stats_metrics';
import * as migration_20261218_042052_add_views_source from './20261218_042052_add_views_source';

export const migrations = [
  {
    up: migration_20261018_205539_init.up,
    down: migration_20261018_205539_init.down,
    name: '20261018_205539_init',
  },
  {
    up: migration_20261021_133144_editable_content.up,
    down: migration_20261021_133144_editable_content.down,
    name: '20261021_133144_editable_content',
  },
  {
    up: migration_20261021_215800_text_nominations.up,
    down: migration_20261021_215800_text_nominations.down,
    name: '20261021_215800_text_nominations',
  },
  {
    up: migration_20261217_180138_add_xilvans_characters.up,
    down: migration_20261217_180138_add_xilvans_characters.down,
    name: '20261217_180138_add_xilvans_characters',
  },
  {
    up: migration_20261217_193748_remove_extra_stats_metrics.up,
    down: migration_20261217_193748_remove_extra_stats_metrics.down,
    name: '20261217_193748_remove_extra_stats_metrics',
  },
  {
    up: migration_20261218_042052_add_views_source.up,
    down: migration_20261218_042052_add_views_source.down,
    name: '20261218_042052_add_views_source'
  },
];
