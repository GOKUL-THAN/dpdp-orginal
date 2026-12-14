import { Module } from '@nestjs/common';
import { CloudAdapter } from './cloud.adapter';

@Module({
  providers: [CloudAdapter],
  exports: [CloudAdapter],
})
export class CloudModule {}