import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../common/supabase/supabase.service';

export interface ApiResponse<T = any> {
    statusCode: number;
    intOpCode: string;
    data: T;
}

@Injectable()
export class GroupsService {
    constructor(private supabaseService: SupabaseService) { }

    getSupabaseClient() {
        return this.supabaseService.getClient();
    }

    private createResponse<T>(statusCode: number, intOpCode: string, data: T): ApiResponse<T> {
        return { statusCode, intOpCode, data };
    }

    async findAll(): Promise<ApiResponse> {
        try {
            const supabase = this.supabaseService.getClient();
            const { data, error } = await supabase
                .from('grupos')
                .select('*')
                .order('creado_en', { ascending: false });

            if (error) {
                return this.createResponse(500, 'SxER091', [{ error: error.message }]);
            }

            return this.createResponse(200, 'SxPM025', data || []);
        } catch (error: any) {
            return this.createResponse(500, 'SxER092', [{ error: `Error interno: ${error.message}` }]);
        }
    }

    async findOne(id: string): Promise<ApiResponse> {
        try {
            const supabase = this.supabaseService.getClient();
            const { data, error } = await supabase
                .from('grupos')
                .select('*')
                .eq('id', id)
                .single();

            if (error || !data) {
                return this.createResponse(404, 'SxPM024', [{ error: 'Grupo no encontrado' }]);
            }

            return this.createResponse(200, 'SxPM025', data);
        } catch (error: any) {
            return this.createResponse(500, 'SxER092', [{ error: `Error interno: ${error.message}` }]);
        }
    }

    async create(data: { nombre: string; descripcion?: string; creador_id: string }): Promise<ApiResponse> {
        try {
            const supabase = this.supabaseService.getClient();
            const { data: group, error } = await supabase
                .from('grupos')
                .insert({
                    nombre: data.nombre,
                    descripcion: data.descripcion,
                    creador_id: data.creador_id,
                    creado_en: new Date().toISOString()
                })
                .select()
                .single();

            if (error) {
                return this.createResponse(500, 'SxER091', [{ error: error.message }]);
            }

            await supabase.from('grupo_miembros').insert({
                grupo_id: group.id,
                usuario_id: data.creador_id,
                fecha_unido: new Date().toISOString()
            });

            return this.createResponse(201, 'SxPM021', group);
        } catch (error: any) {
            return this.createResponse(500, 'SxER092', [{ error: `Error interno: ${error.message}` }]);
        }
    }

    async update(id: string, data: { nombre?: string; descripcion?: string }): Promise<ApiResponse> {
        try {
            const supabase = this.supabaseService.getClient();
            const { data: group, error } = await supabase
                .from('grupos')
                .update(data)
                .eq('id', id)
                .select()
                .single();

            if (error) {
                return this.createResponse(500, 'SxER091', [{ error: error.message }]);
            }

            return this.createResponse(200, 'SxPM022', group);
        } catch (error: any) {
            return this.createResponse(500, 'SxER092', [{ error: `Error interno: ${error.message}` }]);
        }
    }

    async remove(id: string): Promise<ApiResponse> {
        try {
            const supabase = this.supabaseService.getClient();
            const { error } = await supabase
                .from('grupos')
                .delete()
                .eq('id', id);

            if (error) {
                return this.createResponse(500, 'SxER091', [{ error: error.message }]);
            }

            return this.createResponse(200, 'SxPM023', [{ message: 'Grupo eliminado exitosamente' }]);
        } catch (error: any) {
            return this.createResponse(500, 'SxER092', [{ error: `Error interno: ${error.message}` }]);
        }
    }

    async getMembers(grupoId: string): Promise<ApiResponse> {
        try {
            const supabase = this.supabaseService.getClient();
            const { data, error } = await supabase
                .from('grupo_miembros')
                .select('*, usuarios:usuarios(id, email, username, nombre_completo)')
                .eq('grupo_id', grupoId);

            if (error) {
                return this.createResponse(500, 'SxER091', [{ error: error.message }]);
            }

            return this.createResponse(200, 'SxPM025', data || []);
        } catch (error: any) {
            return this.createResponse(500, 'SxER092', [{ error: `Error interno: ${error.message}` }]);
        }
    }

    async addMember(data: { grupo_id: string; usuario_id: string }): Promise<ApiResponse> {
        try {
            const supabase = this.supabaseService.getClient();
            const { data: member, error } = await supabase
                .from('grupo_miembros')
                .insert({
                    grupo_id: data.grupo_id,
                    usuario_id: data.usuario_id,
                    fecha_unido: new Date().toISOString()
                })
                .select()
                .single();

            if (error) {
                return this.createResponse(500, 'SxER091', [{ error: error.message }]);
            }

            return this.createResponse(201, 'SxPM031', member);
        } catch (error: any) {
            return this.createResponse(500, 'SxER092', [{ error: `Error interno: ${error.message}` }]);
        }
    }

    async removeMember(data: { grupo_id: string; usuario_id: string }): Promise<ApiResponse> {
        try {
            const supabase = this.supabaseService.getClient();
            const { error } = await supabase
                .from('grupo_miembros')
                .delete()
                .match({ grupo_id: data.grupo_id, usuario_id: data.usuario_id });

            if (error) {
                return this.createResponse(500, 'SxER091', [{ error: error.message }]);
            }

            return this.createResponse(200, 'SxPM032', [{ message: 'Miembro eliminado del grupo' }]);
        } catch (error: any) {
            return this.createResponse(500, 'SxER092', [{ error: `Error interno: ${error.message}` }]);
        }
    }

    async getUserPermissions(grupoId: string, usuarioId: string): Promise<ApiResponse> {
        try {
            const supabase = this.supabaseService.getClient();
            const { data, error } = await supabase
                .from('grupo_usuario_permisos')
                .select('permiso_id, permisos:permisos(nombre, descripcion)')
                .eq('grupo_id', grupoId)
                .eq('usuario_id', usuarioId);

            if (error) {
                return this.createResponse(500, 'SxER091', [{ error: error.message }]);
            }

            return this.createResponse(200, 'SxPM041', data || []);
        } catch (error: any) {
            return this.createResponse(500, 'SxER092', [{ error: `Error interno: ${error.message}` }]);
        }
    }

    async setUserPermissions(data: { grupo_id: string; usuario_id: string; permisos: string[] }): Promise<ApiResponse> {
        try {
            const supabase = this.supabaseService.getClient();
            await supabase
                .from('grupo_usuario_permisos')
                .delete()
                .match({ grupo_id: data.grupo_id, usuario_id: data.usuario_id });

            const permissionsToInsert = data.permisos.map(permiso_id => ({
                grupo_id: data.grupo_id,
                usuario_id: data.usuario_id,
                permiso_id
            }));

            if (permissionsToInsert.length > 0) {
                const { error } = await supabase
                    .from('grupo_usuario_permisos')
                    .insert(permissionsToInsert);

                if (error) {
                    return this.createResponse(500, 'SxER091', [{ error: error.message }]);
                }
            }

            return this.createResponse(200, 'SxPM041', [{ message: 'Permisos actualizados' }]);
        } catch (error: any) {
            return this.createResponse(500, 'SxER092', [{ error: `Error interno: ${error.message}` }]);
        }
    }

    async getUserGroups(usuarioId: string): Promise<ApiResponse> {
        try {
            const supabase = this.supabaseService.getClient();
            const { data, error } = await supabase
                .from('grupo_miembros')
                .select('grupo_id, fecha_unido, grupos:grupos(id, nombre, descripcion)')
                .eq('usuario_id', usuarioId);

            if (error) {
                return this.createResponse(500, 'SxER091', [{ error: error.message }]);
            }

            return this.createResponse(200, 'SxPM025', data || []);
        } catch (error: any) {
            return this.createResponse(500, 'SxER092', [{ error: `Error interno: ${error.message}` }]);
        }
    }
}