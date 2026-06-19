import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Topic } from '../entities/topic.entity';

@Injectable()
export class TopicsService {
  constructor(@InjectRepository(Topic) private topicRepo: Repository<Topic>) {}

  async findAll() {
    const topics = await this.topicRepo.find({ relations: ['lessons'], order: { orderIndex: 'ASC' } });
    return topics.map((t) => ({ ...t, lessonCount: t.lessons?.length || 0, lessons: undefined }));
  }

  findOne(id: number) {
    return this.topicRepo.findOne({ where: { id }, relations: ['lessons'] });
  }
}
