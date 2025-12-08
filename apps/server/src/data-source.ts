import { DataSource } from 'typeorm';
import config from './app/app.config';
import migrations from './migrations';
/**
 * Creates a data source based on the app config. This is used by the typeorm cli, generally to generate migrations.
 */
async function buildDataSource() {
  return new DataSource({
    ...config().DATA_SOURCE,
    entities: [__dirname + '/**/*.entity{.ts,.js}'],
    migrations
  });
}
export default buildDataSource();