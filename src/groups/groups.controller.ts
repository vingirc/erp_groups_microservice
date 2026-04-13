import { Controller, Get, Post, Patch, Delete, Body, Param, Headers } from '@nestjs/common';
import { GroupsService } from './groups.service';

interface CreateGroupDto {
    nombre: string;
    descripcion?: string;
    creador_id: string;
}

interface UpdateGroupDto {
    nombre?: string;
    descripcion?: string;
}

interface AddMemberDto {
    grupo_id: string;
    usuario_id: string;
}

interface SetPermissionsDto {
    grupo_id: string;
    usuario_id: string;
    permisos: string[];
}

@Controller('groups')
export class GroupsController {
    constructor(private readonly groupsService: GroupsService) { }

    @Get('mine')
    async getMyGroups(@Headers('x-user-id') userId: string) {
        console.log('[groups] getMyGroups called with userId:', userId);
        
        if (!userId) {
            return { statusCode: 401, intOpCode: 'SxER401', data: [{ error: 'No se proporcionó ID de usuario' }] };
        }

        const supabase = this.groupsService.getSupabaseClient();
        console.log('[groups] Fetching user permissions for:', userId);
        
        const { data: userData, error: userError } = await supabase
            .from('usuarios')
            .select('permisos_globales')
            .eq('id', userId)
            .single();

        console.log('[groups] User data:', userData, 'error:', userError);

        if (userError || !userData) {
            console.log('[groups] No user data found, using getUserGroups');
            return this.groupsService.getUserGroups(userId);
        }

        const permisos = userData.permisos_globales || [];
        console.log('[groups] User permissions:', permisos);
        
        if (permisos.includes('all')) {
            console.log('[groups] User has all permissions, returning all groups');
            return this.groupsService.findAll();
        }

        console.log('[groups] User does not have all permissions, returning user groups');
        return this.groupsService.getUserGroups(userId);
    }

    @Get()
    findAll() {
        return this.groupsService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.groupsService.findOne(id);
    }

    @Post()
    create(@Body() createGroupDto: CreateGroupDto) {
        return this.groupsService.create(createGroupDto);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateGroupDto: UpdateGroupDto) {
        return this.groupsService.update(id, updateGroupDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.groupsService.remove(id);
    }

    @Get(':id/members')
    getMembers(@Param('id') id: string) {
        return this.groupsService.getMembers(id);
    }

    @Post('members')
    addMember(@Body() addMemberDto: AddMemberDto) {
        return this.groupsService.addMember(addMemberDto);
    }

    @Delete('members')
    removeMember(@Body() addMemberDto: AddMemberDto) {
        return this.groupsService.removeMember(addMemberDto);
    }

    @Get(':id/users/:userId/permissions')
    getUserPermissions(@Param('id') id: string, @Param('userId') userId: string) {
        return this.groupsService.getUserPermissions(id, userId);
    }

    @Post('permissions')
    setUserPermissions(@Body() setPermissionsDto: SetPermissionsDto) {
        return this.groupsService.setUserPermissions(setPermissionsDto);
    }

    @Get('user/:userId')
    getUserGroups(@Param('userId') userId: string, @Headers('x-user-id') xUserId: string) {
        const effectiveUserId = xUserId || userId;
        return this.groupsService.getUserGroups(effectiveUserId);
    }

    @Get('mine')
    async getMyGroups(@Headers('x-user-id') userId: string) {
        console.log('[groups] getMyGroups called with userId:', userId);
        
        if (!userId) {
            return { statusCode: 401, intOpCode: 'SxER401', data: [{ error: 'No se proporcionó ID de usuario' }] };
        }

        const supabase = this.groupsService.getSupabaseClient();
        console.log('[groups] Fetching user permissions for:', userId);
        
        const { data: userData, error: userError } = await supabase
            .from('usuarios')
            .select('permisos_globales')
            .eq('id', userId)
            .single();

        console.log('[groups] User data:', userData, 'error:', userError);

        if (userError || !userData) {
            console.log('[groups] No user data found, using getUserGroups');
            return this.groupsService.getUserGroups(userId);
        }

        const permisos = userData.permisos_globales || [];
        console.log('[groups] User permissions:', permisos);
        
        if (permisos.includes('all')) {
            console.log('[groups] User has all permissions, returning all groups');
            return this.groupsService.findAll();
        }

        console.log('[groups] User does not have all permissions, returning user groups');
        return this.groupsService.getUserGroups(userId);
    }
}