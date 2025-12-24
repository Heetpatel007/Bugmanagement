import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from './entities/project.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { User } from 'src/auth/entities/user.entity';
import { ForbiddenException } from '@nestjs/common';
import { RequestUser } from 'src/auth/types/request-user.type';
@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepo: Repository<Project>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) { }

  async create(dto: CreateProjectDto, owner: RequestUser) {
    const dbOwner = await this.userRepo.findOne({
      where: { cognitoSub: owner.sub }, // ✅ works now
    });

    if (!dbOwner) {
      throw new NotFoundException(`User with sub ${owner.sub} not found in DB`);
    }

    const project = this.projectRepo.create(dto);
    project.members = [dbOwner];

    await this.projectRepo.save(project);

    return {
      meta: { status: 201, message: 'Project created successfully' },
      data: {
        ...project,
        members: project.members.map(m => ({
          id: m.id,
          email: m.email,
          role: m.role,
        })),
      },
    };
  }

  async findAll(user: RequestUser) {
    const projects = await this.projectRepo.find({
      relations: ['members'],
    });

    const filtered = projects.filter(p =>
      p.members.some(m => m.cognitoSub === user.sub),
    );

    return {
      meta: { status: 200, message: 'Projects fetched successfully' },
      data: filtered.map(project => ({
        ...project,
        members: project.members.map(m => ({
          id: m.id,
          email: m.email,
          role: m.role,
        })),
      })),
    };
  }

  async findOne(id: string, user: RequestUser) {
    const project = await this.projectRepo.findOne({
      where: { id },
      relations: ['members'],
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const isMember = project.members.some(m => m.cognitoSub === user.sub);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this project');
    }

    return {
      meta: { status: 200, message: 'Project fetched successfully' },
      data: {
        ...project,
        members: project.members.map(m => ({
          id: m.id,
          email: m.email,
          role: m.role,
        })),
      },
    };
  }

  async update(id: string, dto: UpdateProjectDto) {
    const project = await this.projectRepo.findOne({ where: { id } });
    if (!project) throw new NotFoundException('Project not found');

    Object.assign(project, dto);
    await this.projectRepo.save(project);

    return {
      meta: { status: 200, message: 'Project updated successfully' },
      data: project,
    };
  }

  async remove(id: string) {
    const project = await this.projectRepo.findOne({ where: { id } });
    if (!project) throw new NotFoundException('Project not found');

    await this.projectRepo.remove(project);

    return {
      meta: { status: 200, message: 'Project deleted successfully' },
      data: { id },
    };
  }
}
