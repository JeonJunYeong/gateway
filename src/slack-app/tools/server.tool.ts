import { Injectable } from '@nestjs/common';
import { ToolInput, ToolOutput } from '../interfaces';
import { BaseTool } from './base.tool';

@Injectable()
export class ServerTool extends BaseTool {
  readonly name = 'server';
  readonly description = '서버 상태 조회, 재부팅, 서비스 상태 확인';

  async execute(input: ToolInput): Promise<ToolOutput> {
    const query = input.query.toLowerCase();

    if (query.includes('재부팅') || query.includes('restart') || query.includes('reboot')) {
      const serverId = (input.params?.serverId as string) ?? 'srv-001';
      return this.success(
        { serverId, action: 'reboot', status: 'completed', timestamp: new Date().toISOString() },
        `서버 ${serverId} 재부팅이 완료되었습니다. ✅`,
      );
    }

    if (query.includes('서비스')) {
      const services = [
        { name: 'nginx', status: '실행 중', uptime: '12d 4h' },
        { name: 'postgresql', status: '실행 중', uptime: '12d 4h' },
        { name: 'redis', status: '실행 중', uptime: '5d 2h' },
      ];
      const summary = services.map((s) => `• ${s.name}: ${s.status} (${s.uptime})`).join('\n');
      return this.success(services, `서비스 상태\n\n${summary}`);
    }

    // 서버 상태 조회 (stub)
    const servers = [
      { id: 'srv-001', name: '운영 서버 1', cpu: 15, memory: 48, disk: 62, status: '정상' },
      { id: 'srv-002', name: '운영 서버 2', cpu: 22, memory: 61, disk: 55, status: '정상' },
      { id: 'srv-003', name: 'DB 서버', cpu: 8, memory: 72, disk: 80, status: '주의' },
    ];

    const summary = servers
      .map(
        (s) =>
          `• *${s.name}*\n  CPU: ${s.cpu}% | Memory: ${s.memory}% | Disk: ${s.disk}% | 상태: ${s.status}`,
      )
      .join('\n');

    return this.success(servers, `운영 서버 ${servers.length}대 상태\n\n${summary}`);
  }
}
