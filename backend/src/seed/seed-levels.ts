import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { LevelConfig } from '../entities/level-config.entity';

dotenv.config();

const RESET = process.argv.includes('--reset');

const LEVELS = [
  { level: 1, name: 'Học sinh', minXp: 0 },
  { level: 2, name: 'Tập sự', minXp: 100 },
  { level: 3, name: 'Chiến sĩ', minXp: 250 },
  { level: 4, name: 'Cán bộ', minXp: 500 },
  { level: 5, name: 'Sử gia trẻ', minXp: 900 },
  { level: 6, name: 'Anh hùng', minXp: 1400 },
  { level: 7, name: 'Nhà nghiên cứu', minXp: 2200 },
  { level: 8, name: 'Chuyên gia lịch sử', minXp: 3500 },
];

async function run() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '3306'),
    username: process.env.DATABASE_USER || 'root',
    password: process.env.DATABASE_PASSWORD || '',
    database: process.env.DATABASE_NAME || 'vietnam_history',
    entities: [LevelConfig],
    synchronize: true,
    charset: 'utf8mb4',
  });

  await dataSource.initialize();
  const levelRepo = dataSource.getRepository(LevelConfig);

  if (RESET) {
    const deleted = await levelRepo.clear();
    console.log('[seed:levels] --reset: đã xóa cấu hình cấp độ cũ.');
  }

  let created = 0;
  let skipped = 0;
  let updated = 0;

  for (const item of LEVELS) {
    const existing = await levelRepo.findOne({ where: { level: item.level } });
    if (!existing) {
      const saved = await levelRepo.save(levelRepo.create(item));
      created++;
      console.log(`[seed:levels] + Lv.${saved.level} ${saved.name} (${saved.minXp} XP)`);
      continue;
    }

    if (RESET) {
      existing.name = item.name;
      existing.minXp = item.minXp;
      await levelRepo.save(existing);
      updated++;
      console.log(`[seed:levels] ~ Lv.${existing.level} ${existing.name} (${existing.minXp} XP)`);
    } else {
      skipped++;
    }
  }

  console.log(`[seed:levels] Tổng: tạo mới ${created}, cập nhật ${updated}, bỏ qua ${skipped}.`);
  console.log('        Dùng `npm run seed:levels -- --reset` để xóa rồi tạo lại cấu hình mẫu.');

  await dataSource.destroy();
}

run().catch((err) => {
  console.error('[seed:levels] Lỗi:', err);
  process.exit(1);
});
