import { Injectable } from '@nestjs/common';
import { ToolInput, ToolOutput } from '../interfaces';
import { BaseTool } from './base.tool';

@Injectable()
export class Neo4jTool extends BaseTool {
  readonly name = 'neo4j';
  readonly description = 'Neo4j 그래프 DB 노드/관계 조회 및 Cypher 실행';

  async execute(input: ToolInput): Promise<ToolOutput> {
    const query = input.query.toLowerCase();

    if (query.includes('스키마')) {
      return this.success(
        {
          nodeLabels: ['Employee', 'Department', 'Project', 'Customer'],
          relationshipTypes: ['BELONGS_TO', 'MANAGES', 'WORKS_ON', 'ASSIGNED_TO'],
        },
        'Neo4j 스키마를 조회했습니다.\n• 노드: Employee, Department, Project, Customer\n• 관계: BELONGS_TO, MANAGES, WORKS_ON, ASSIGNED_TO',
      );
    }

    if (query.includes('관계')) {
      const nodeA = (input.params?.nodeA as string) ?? 'Employee';
      const nodeB = (input.params?.nodeB as string) ?? 'Department';
      return this.success(
        { nodes: [], relationships: [], query: `MATCH (a:${nodeA})-[r]->(b:${nodeB}) RETURN a,r,b` },
        `${nodeA}와 ${nodeB}의 관계를 조회했습니다. (연결된 데이터 없음 — 실제 연동 필요)`,
      );
    }

    if (query.includes('cypher') || query.includes('쿼리')) {
      return this.success(
        { records: [] },
        'Cypher 실행 결과가 없습니다. 실제 Neo4j 연동 후 사용 가능합니다.',
      );
    }

    return this.success({ records: [] }, 'Neo4j 조회 결과가 없습니다.');
  }
}
