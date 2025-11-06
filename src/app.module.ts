import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { McpModule, McpTransportType } from '@rekog/mcp-nest';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { typeOrmConfig } from './config/typeorm.config';
import { EmployeesModule } from './employees/employees.module';
import { DepartmentsModule } from './departments/departments.module';
import { JobsModule } from './jobs/jobs.module';
import { LocationsModule } from './locations/locations.module';
import { CountriesModule } from './countries/countries.module';
import { RegionsModule } from './regions/regions.module';
import { EmployeesTool } from './mcp/tools/employees.tool';
import { DepartmentsTool } from './mcp/tools/departments.tool';
import { JobsTool } from './mcp/tools/jobs.tool';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot(typeOrmConfig),
    McpModule.forRoot({
      name: 'hr-management-mcp',
      version: '1.0.0',
      transport: McpTransportType.STDIO,
    }),
    EmployeesModule,
    DepartmentsModule,
    JobsModule,
    LocationsModule,
    CountriesModule,
    RegionsModule,
  ],
  controllers: [AppController],
  providers: [AppService, EmployeesTool, DepartmentsTool, JobsTool],
})
export class AppModule {}
