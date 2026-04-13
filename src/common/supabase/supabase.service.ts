import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
    private supabase: SupabaseClient;

    constructor(private configService: ConfigService) {
        const supabaseUrl = this.configService.get<string>('SUPABASE_URL') || 'https://slwvejyddzmytboumtgf.supabase.co';
        const supabaseKey = this.configService.get<string>('SUPABASE_KEY') || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNsd3ZlanlkZHpteXRib3VtdGdmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQzOTcxODMsImV4cCI6MjA4OTk3MzE4M30.K8koG27b7TLMih8VBh09dAT1x6c5KQU3hs_PfAmKT1Q';
        this.supabase = createClient(supabaseUrl, supabaseKey);
    }

    getClient(): SupabaseClient {
        return this.supabase;
    }
}