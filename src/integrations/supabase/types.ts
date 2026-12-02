export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      accounts_payable: {
        Row: {
          amount: number
          amount_paid: number
          balance: number
          created_at: string | null
          due_date: string
          id: string
          institution_id: string
          invoice_date: string
          invoice_number: string
          notes: string | null
          payment_terms: string | null
          status: string | null
          updated_at: string | null
          vendor_id: string | null
          vendor_name: string
        }
        Insert: {
          amount: number
          amount_paid?: number
          balance: number
          created_at?: string | null
          due_date: string
          id?: string
          institution_id: string
          invoice_date?: string
          invoice_number: string
          notes?: string | null
          payment_terms?: string | null
          status?: string | null
          updated_at?: string | null
          vendor_id?: string | null
          vendor_name: string
        }
        Update: {
          amount?: number
          amount_paid?: number
          balance?: number
          created_at?: string | null
          due_date?: string
          id?: string
          institution_id?: string
          invoice_date?: string
          invoice_number?: string
          notes?: string | null
          payment_terms?: string | null
          status?: string | null
          updated_at?: string | null
          vendor_id?: string | null
          vendor_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounts_payable_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_payable_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_payable_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "accounts_payable_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      accounts_receivable: {
        Row: {
          amount: number
          amount_paid: number
          balance: number
          billing_invoice_id: string | null
          created_at: string | null
          customer_id: string | null
          customer_name: string
          due_date: string
          id: string
          institution_id: string
          invoice_date: string
          invoice_number: string
          notes: string | null
          payment_terms: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          amount_paid?: number
          balance: number
          billing_invoice_id?: string | null
          created_at?: string | null
          customer_id?: string | null
          customer_name: string
          due_date: string
          id?: string
          institution_id: string
          invoice_date?: string
          invoice_number: string
          notes?: string | null
          payment_terms?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          amount_paid?: number
          balance?: number
          billing_invoice_id?: string | null
          created_at?: string | null
          customer_id?: string | null
          customer_name?: string
          due_date?: string
          id?: string
          institution_id?: string
          invoice_date?: string
          invoice_number?: string
          notes?: string | null
          payment_terms?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "accounts_receivable_billing_invoice_id_fkey"
            columns: ["billing_invoice_id"]
            isOneToOne: false
            referencedRelation: "billing_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_receivable_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_receivable_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_receivable_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_receivable_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_receivable_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      achievements: {
        Row: {
          achievement_type: string
          completed: boolean | null
          completed_at: string | null
          created_at: string | null
          id: string
          progress: number | null
          target: number | null
          user_id: string
        }
        Insert: {
          achievement_type: string
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          progress?: number | null
          target?: number | null
          user_id: string
        }
        Update: {
          achievement_type?: string
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          progress?: number | null
          target?: number | null
          user_id?: string
        }
        Relationships: []
      }
      admission_bed_segments: {
        Row: {
          admission_id: string
          bed_id: string | null
          bed_type: string | null
          created_at: string
          hospital_id: string
          id: string
          nights_billed: number
          patient_id: string
          segment_end: string | null
          segment_start: string
          updated_at: string
        }
        Insert: {
          admission_id: string
          bed_id?: string | null
          bed_type?: string | null
          created_at?: string
          hospital_id: string
          id?: string
          nights_billed?: number
          patient_id: string
          segment_end?: string | null
          segment_start: string
          updated_at?: string
        }
        Update: {
          admission_id?: string
          bed_id?: string | null
          bed_type?: string | null
          created_at?: string
          hospital_id?: string
          id?: string
          nights_billed?: number
          patient_id?: string
          segment_end?: string | null
          segment_start?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "admission_bed_segments_admission_id_fkey"
            columns: ["admission_id"]
            isOneToOne: false
            referencedRelation: "hospital_admissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admission_bed_segments_bed_id_fkey"
            columns: ["bed_id"]
            isOneToOne: false
            referencedRelation: "hospital_beds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admission_bed_segments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admission_bed_segments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_chat_conversations: {
        Row: {
          created_at: string | null
          id: string
          is_archived: boolean | null
          title: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_archived?: boolean | null
          title?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_archived?: boolean | null
          title?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ai_chat_messages: {
        Row: {
          clinical_decisions: Json | null
          content: string
          conversation_id: string
          created_at: string | null
          id: string
          image_data: string | null
          role: string
        }
        Insert: {
          clinical_decisions?: Json | null
          content: string
          conversation_id: string
          created_at?: string | null
          id?: string
          image_data?: string | null
          role: string
        }
        Update: {
          clinical_decisions?: Json | null
          content?: string
          conversation_id?: string
          created_at?: string | null
          id?: string
          image_data?: string | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ai_chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_diagnosis_history: {
        Row: {
          analysis: string | null
          created_at: string
          id: string
          patient_context: Json | null
          symptoms: string
          user_id: string
        }
        Insert: {
          analysis?: string | null
          created_at?: string
          id?: string
          patient_context?: Json | null
          symptoms: string
          user_id: string
        }
        Update: {
          analysis?: string | null
          created_at?: string
          id?: string
          patient_context?: Json | null
          symptoms?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_rate_limit_events: {
        Row: {
          created_at: string
          function_name: string
          id: number
          user_id: string
        }
        Insert: {
          created_at?: string
          function_name: string
          id?: never
          user_id: string
        }
        Update: {
          created_at?: string
          function_name?: string
          id?: never
          user_id?: string
        }
        Relationships: []
      }
      allergy_severity: {
        Row: {
          code: string
          color_class: string | null
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean
          name: string
        }
        Insert: {
          code: string
          color_class?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          code?: string
          color_class?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      ambulance_dispatches: {
        Row: {
          ambulance_unit: string
          arrived_at: string | null
          completed_at: string | null
          contact_phone: string | null
          created_at: string | null
          crew_lead_id: string | null
          delivered_at: string | null
          departed_at: string | null
          destination: string
          destination_lat: number | null
          destination_lng: number | null
          dispatched_at: string | null
          dispatcher_id: string | null
          distance_km: number | null
          estimated_eta_minutes: number | null
          id: string
          institution_id: string | null
          notes: string | null
          patient_id: string | null
          patient_name: string
          pickup_lat: number | null
          pickup_lng: number | null
          pickup_location: string
          priority: string
          status: string
          updated_at: string | null
        }
        Insert: {
          ambulance_unit: string
          arrived_at?: string | null
          completed_at?: string | null
          contact_phone?: string | null
          created_at?: string | null
          crew_lead_id?: string | null
          delivered_at?: string | null
          departed_at?: string | null
          destination: string
          destination_lat?: number | null
          destination_lng?: number | null
          dispatched_at?: string | null
          dispatcher_id?: string | null
          distance_km?: number | null
          estimated_eta_minutes?: number | null
          id?: string
          institution_id?: string | null
          notes?: string | null
          patient_id?: string | null
          patient_name: string
          pickup_lat?: number | null
          pickup_lng?: number | null
          pickup_location: string
          priority?: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          ambulance_unit?: string
          arrived_at?: string | null
          completed_at?: string | null
          contact_phone?: string | null
          created_at?: string | null
          crew_lead_id?: string | null
          delivered_at?: string | null
          departed_at?: string | null
          destination?: string
          destination_lat?: number | null
          destination_lng?: number | null
          dispatched_at?: string | null
          dispatcher_id?: string | null
          distance_km?: number | null
          estimated_eta_minutes?: number | null
          id?: string
          institution_id?: string | null
          notes?: string | null
          patient_id?: string | null
          patient_name?: string
          pickup_lat?: number | null
          pickup_lng?: number | null
          pickup_location?: string
          priority?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ambulance_dispatches_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ambulance_dispatches_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ambulance_dispatches_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "ambulance_dispatches_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ambulance_dispatches_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      ambulance_positions: {
        Row: {
          accuracy_m: number | null
          dispatch_id: string
          id: string
          institution_id: string | null
          lat: number
          lng: number
          recorded_at: string
          recorded_by: string | null
        }
        Insert: {
          accuracy_m?: number | null
          dispatch_id: string
          id?: string
          institution_id?: string | null
          lat: number
          lng: number
          recorded_at?: string
          recorded_by?: string | null
        }
        Update: {
          accuracy_m?: number | null
          dispatch_id?: string
          id?: string
          institution_id?: string | null
          lat?: number
          lng?: number
          recorded_at?: string
          recorded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ambulance_positions_dispatch_id_fkey"
            columns: ["dispatch_id"]
            isOneToOne: false
            referencedRelation: "ambulance_dispatches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ambulance_positions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ambulance_positions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ambulance_positions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      analytics_events: {
        Row: {
          created_at: string
          event_name: string
          id: string
          occurred_at: string
          path: string | null
          props: Json | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          event_name: string
          id?: string
          occurred_at?: string
          path?: string | null
          props?: Json | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_name?: string
          id?: string
          occurred_at?: string
          path?: string | null
          props?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      anc_visits: {
        Row: {
          bp_diastolic: number | null
          bp_systolic: number | null
          created_at: string
          fetal_heart_rate: number | null
          gestational_age_weeks: number | null
          hemoglobin: number | null
          id: string
          institution_id: string
          next_visit_date: string | null
          notes: string | null
          patient_id: string
          urine_protein: string | null
          visit_date: string
          visit_number: number
          weight_kg: number | null
        }
        Insert: {
          bp_diastolic?: number | null
          bp_systolic?: number | null
          created_at?: string
          fetal_heart_rate?: number | null
          gestational_age_weeks?: number | null
          hemoglobin?: number | null
          id?: string
          institution_id: string
          next_visit_date?: string | null
          notes?: string | null
          patient_id: string
          urine_protein?: string | null
          visit_date?: string
          visit_number: number
          weight_kg?: number | null
        }
        Update: {
          bp_diastolic?: number | null
          bp_systolic?: number | null
          created_at?: string
          fetal_heart_rate?: number | null
          gestational_age_weeks?: number | null
          hemoglobin?: number | null
          id?: string
          institution_id?: string
          next_visit_date?: string | null
          notes?: string | null
          patient_id?: string
          urine_protein?: string | null
          visit_date?: string
          visit_number?: number
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "anc_visits_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anc_visits_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anc_visits_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "anc_visits_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anc_visits_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      app_owner_wallet: {
        Row: {
          balance: number
          created_at: string
          currency: string
          id: string
          updated_at: string
        }
        Insert: {
          balance?: number
          created_at?: string
          currency?: string
          id?: string
          updated_at?: string
        }
        Update: {
          balance?: number
          created_at?: string
          currency?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      app_owner_wallet_credits: {
        Row: {
          amount: number
          created_at: string
          currency: string
          description: string | null
          external_ref: string
          gateway: string
          id: string
          payer_id: string | null
          reference_id: string | null
          reference_type: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          description?: string | null
          external_ref: string
          gateway: string
          id?: string
          payer_id?: string | null
          reference_id?: string | null
          reference_type?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          description?: string | null
          external_ref?: string
          gateway?: string
          id?: string
          payer_id?: string | null
          reference_id?: string | null
          reference_type?: string | null
        }
        Relationships: []
      }
      application_extended_data: {
        Row: {
          admin_notes: Json
          application_id: string
          application_type: string
          created_at: string | null
          extended_data: Json
          id: string
          updated_at: string | null
          verification_checklist: Json
        }
        Insert: {
          admin_notes?: Json
          application_id: string
          application_type: string
          created_at?: string | null
          extended_data?: Json
          id?: string
          updated_at?: string | null
          verification_checklist?: Json
        }
        Update: {
          admin_notes?: Json
          application_id?: string
          application_type?: string
          created_at?: string | null
          extended_data?: Json
          id?: string
          updated_at?: string | null
          verification_checklist?: Json
        }
        Relationships: []
      }
      appointment_reminders: {
        Row: {
          appointment_id: string
          created_at: string
          id: string
          patient_id: string
          reminder_type: string
          sent_at: string
        }
        Insert: {
          appointment_id: string
          created_at?: string
          id?: string
          patient_id: string
          reminder_type?: string
          sent_at?: string
        }
        Update: {
          appointment_id?: string
          created_at?: string
          id?: string
          patient_id?: string
          reminder_type?: string
          sent_at?: string
        }
        Relationships: []
      }
      appointment_types: {
        Row: {
          code: string
          created_at: string | null
          description: string | null
          display_order: number | null
          duration_minutes: number | null
          id: string
          is_active: boolean
          is_virtual: boolean
          name: string
        }
        Insert: {
          code: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          duration_minutes?: number | null
          id?: string
          is_active?: boolean
          is_virtual?: boolean
          name: string
        }
        Update: {
          code?: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          duration_minutes?: number | null
          id?: string
          is_active?: boolean
          is_virtual?: boolean
          name?: string
        }
        Relationships: []
      }
      appointment_waitlist: {
        Row: {
          cancelled_at: string | null
          created_at: string
          expires_at: string | null
          id: string
          notes: string | null
          notified_at: string | null
          patient_id: string
          preferred_date_end: string | null
          preferred_date_start: string | null
          preferred_time_end: string | null
          preferred_time_start: string | null
          provider_id: string
          status: string
          updated_at: string
          urgency: string
        }
        Insert: {
          cancelled_at?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          notes?: string | null
          notified_at?: string | null
          patient_id: string
          preferred_date_end?: string | null
          preferred_date_start?: string | null
          preferred_time_end?: string | null
          preferred_time_start?: string | null
          provider_id: string
          status?: string
          updated_at?: string
          urgency?: string
        }
        Update: {
          cancelled_at?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          notes?: string | null
          notified_at?: string | null
          patient_id?: string
          preferred_date_end?: string | null
          preferred_date_start?: string | null
          preferred_time_end?: string | null
          preferred_time_start?: string | null
          provider_id?: string
          status?: string
          updated_at?: string
          urgency?: string
        }
        Relationships: []
      }
      appointments: {
        Row: {
          appointment_date: string | null
          appointment_time: string | null
          appointment_type: string | null
          booked_for_name: string | null
          cancelled_at: string | null
          consultation_fee: number | null
          created_at: string
          date: string
          dependent_id: string | null
          duration: number | null
          follow_up_status: string | null
          id: string
          institution_id: string | null
          no_show_at: string | null
          no_show_reason: string | null
          notes: string | null
          patient_id: string
          patient_visit_type: string | null
          provider_id: string
          reminder_sent_at: string | null
          status: string
          time: string
          type: string
          updated_at: string
        }
        Insert: {
          appointment_date?: string | null
          appointment_time?: string | null
          appointment_type?: string | null
          booked_for_name?: string | null
          cancelled_at?: string | null
          consultation_fee?: number | null
          created_at?: string
          date: string
          dependent_id?: string | null
          duration?: number | null
          follow_up_status?: string | null
          id?: string
          institution_id?: string | null
          no_show_at?: string | null
          no_show_reason?: string | null
          notes?: string | null
          patient_id: string
          patient_visit_type?: string | null
          provider_id: string
          reminder_sent_at?: string | null
          status?: string
          time: string
          type: string
          updated_at?: string
        }
        Update: {
          appointment_date?: string | null
          appointment_time?: string | null
          appointment_type?: string | null
          booked_for_name?: string | null
          cancelled_at?: string | null
          consultation_fee?: number | null
          created_at?: string
          date?: string
          dependent_id?: string | null
          duration?: number | null
          follow_up_status?: string | null
          id?: string
          institution_id?: string | null
          no_show_at?: string | null
          no_show_reason?: string | null
          notes?: string | null
          patient_id?: string
          patient_visit_type?: string | null
          provider_id?: string
          reminder_sent_at?: string | null
          status?: string
          time?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_dependent_id_fkey"
            columns: ["dependent_id"]
            isOneToOne: false
            referencedRelation: "patient_dependents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "appointments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      art_cycle_staff: {
        Row: {
          assigned_at: string
          cycle_id: string
          id: string
          role: string
          staff_id: string
        }
        Insert: {
          assigned_at?: string
          cycle_id: string
          id?: string
          role?: string
          staff_id: string
        }
        Update: {
          assigned_at?: string
          cycle_id?: string
          id?: string
          role?: string
          staff_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "art_cycle_staff_cycle_id_fkey"
            columns: ["cycle_id"]
            isOneToOne: false
            referencedRelation: "art_cycles"
            referencedColumns: ["id"]
          },
        ]
      }
      art_cycles: {
        Row: {
          confidentiality_level: string
          created_at: string
          created_by: string | null
          cycle_number: number
          cycle_type: string
          id: string
          institution_id: string
          notes: string | null
          partner_patient_id: string | null
          patient_id: string
          start_date: string | null
          status: string
          updated_at: string
        }
        Insert: {
          confidentiality_level?: string
          created_at?: string
          created_by?: string | null
          cycle_number?: number
          cycle_type: string
          id?: string
          institution_id: string
          notes?: string | null
          partner_patient_id?: string | null
          patient_id: string
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          confidentiality_level?: string
          created_at?: string
          created_by?: string | null
          cycle_number?: number
          cycle_type?: string
          id?: string
          institution_id?: string
          notes?: string | null
          partner_patient_id?: string | null
          patient_id?: string
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      art_procedures: {
        Row: {
          created_at: string
          cycle_id: string
          id: string
          notes: string | null
          outcome: string | null
          performed_by: string | null
          procedure_date: string
          procedure_type: string
        }
        Insert: {
          created_at?: string
          cycle_id: string
          id?: string
          notes?: string | null
          outcome?: string | null
          performed_by?: string | null
          procedure_date?: string
          procedure_type: string
        }
        Update: {
          created_at?: string
          cycle_id?: string
          id?: string
          notes?: string | null
          outcome?: string | null
          performed_by?: string | null
          procedure_date?: string
          procedure_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "art_procedures_cycle_id_fkey"
            columns: ["cycle_id"]
            isOneToOne: false
            referencedRelation: "art_cycles"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_records: {
        Row: {
          accumulated_depreciation: number
          asset_category: string
          asset_code: string
          asset_name: string
          assigned_to: string | null
          created_at: string | null
          currency: string
          current_depreciation_year: number
          depreciation_method: string
          id: string
          institution_id: string
          last_depreciation_date: string | null
          location: string | null
          net_book_value: number
          purchase_cost: number
          purchase_date: string
          salvage_value: number
          status: string
          updated_at: string | null
          useful_life_years: number
        }
        Insert: {
          accumulated_depreciation?: number
          asset_category: string
          asset_code: string
          asset_name: string
          assigned_to?: string | null
          created_at?: string | null
          currency?: string
          current_depreciation_year?: number
          depreciation_method: string
          id?: string
          institution_id: string
          last_depreciation_date?: string | null
          location?: string | null
          net_book_value: number
          purchase_cost: number
          purchase_date: string
          salvage_value?: number
          status?: string
          updated_at?: string | null
          useful_life_years: number
        }
        Update: {
          accumulated_depreciation?: number
          asset_category?: string
          asset_code?: string
          asset_name?: string
          assigned_to?: string | null
          created_at?: string | null
          currency?: string
          current_depreciation_year?: number
          depreciation_method?: string
          id?: string
          institution_id?: string
          last_depreciation_date?: string | null
          location?: string | null
          net_book_value?: number
          purchase_cost?: number
          purchase_date?: string
          salvage_value?: number
          status?: string
          updated_at?: string | null
          useful_life_years?: number
        }
        Relationships: [
          {
            foreignKeyName: "asset_records_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_records_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      asset_register: {
        Row: {
          asset_name: string
          asset_tag: string | null
          assigned_department: string | null
          category: string
          condition: string | null
          created_at: string | null
          id: string
          institution_id: string
          is_shareable: boolean
          last_maintenance_date: string | null
          location: string | null
          maintenance_interval_days: number | null
          manufacturer: string | null
          model_number: string | null
          next_maintenance_date: string | null
          notes: string | null
          purchase_cost: number | null
          purchase_date: string | null
          serial_number: string | null
          share_rate: number | null
          share_terms: string | null
          status: string | null
          updated_at: string | null
          warranty_expiry: string | null
        }
        Insert: {
          asset_name: string
          asset_tag?: string | null
          assigned_department?: string | null
          category?: string
          condition?: string | null
          created_at?: string | null
          id?: string
          institution_id: string
          is_shareable?: boolean
          last_maintenance_date?: string | null
          location?: string | null
          maintenance_interval_days?: number | null
          manufacturer?: string | null
          model_number?: string | null
          next_maintenance_date?: string | null
          notes?: string | null
          purchase_cost?: number | null
          purchase_date?: string | null
          serial_number?: string | null
          share_rate?: number | null
          share_terms?: string | null
          status?: string | null
          updated_at?: string | null
          warranty_expiry?: string | null
        }
        Update: {
          asset_name?: string
          asset_tag?: string | null
          assigned_department?: string | null
          category?: string
          condition?: string | null
          created_at?: string | null
          id?: string
          institution_id?: string
          is_shareable?: boolean
          last_maintenance_date?: string | null
          location?: string | null
          maintenance_interval_days?: number | null
          manufacturer?: string | null
          model_number?: string | null
          next_maintenance_date?: string | null
          notes?: string | null
          purchase_cost?: number | null
          purchase_date?: string | null
          serial_number?: string | null
          share_rate?: number | null
          share_terms?: string | null
          status?: string | null
          updated_at?: string | null
          warranty_expiry?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asset_register_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_register_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_register_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      attendance_records: {
        Row: {
          biometric_verified: boolean
          clock_in_method: string
          clock_in_time: string | null
          clock_out_method: string | null
          clock_out_time: string | null
          created_at: string | null
          date: string
          early_departure: boolean
          id: string
          institution_id: string
          late_arrival: boolean
          location: string | null
          notes: string | null
          overtime_hours: number
          shift_assignment_id: string | null
          staff_id: string
          status: string
          total_hours_worked: number | null
          updated_at: string | null
        }
        Insert: {
          biometric_verified?: boolean
          clock_in_method?: string
          clock_in_time?: string | null
          clock_out_method?: string | null
          clock_out_time?: string | null
          created_at?: string | null
          date: string
          early_departure?: boolean
          id?: string
          institution_id: string
          late_arrival?: boolean
          location?: string | null
          notes?: string | null
          overtime_hours?: number
          shift_assignment_id?: string | null
          staff_id: string
          status?: string
          total_hours_worked?: number | null
          updated_at?: string | null
        }
        Update: {
          biometric_verified?: boolean
          clock_in_method?: string
          clock_in_time?: string | null
          clock_out_method?: string | null
          clock_out_time?: string | null
          created_at?: string | null
          date?: string
          early_departure?: boolean
          id?: string
          institution_id?: string
          late_arrival?: boolean
          location?: string | null
          notes?: string | null
          overtime_hours?: number
          shift_assignment_id?: string | null
          staff_id?: string
          status?: string
          total_hours_worked?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attendance_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "attendance_records_shift_assignment_id_fkey"
            columns: ["shift_assignment_id"]
            isOneToOne: false
            referencedRelation: "shift_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_records_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_records_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          category: string
          created_at: string | null
          details: Json | null
          device_info: string | null
          id: string
          ip_address: string | null
          outcome: string
          resource: string
          resource_id: string | null
          session_id: string | null
          severity: string
          timestamp: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          action: string
          category: string
          created_at?: string | null
          details?: Json | null
          device_info?: string | null
          id?: string
          ip_address?: string | null
          outcome: string
          resource: string
          resource_id?: string | null
          session_id?: string | null
          severity: string
          timestamp?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          action?: string
          category?: string
          created_at?: string | null
          details?: Json | null
          device_info?: string | null
          id?: string
          ip_address?: string | null
          outcome?: string
          resource?: string
          resource_id?: string | null
          session_id?: string | null
          severity?: string
          timestamp?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      badges: {
        Row: {
          category: string
          created_at: string | null
          description: string | null
          icon_url: string | null
          id: string
          name: string
        }
        Insert: {
          category: string
          created_at?: string | null
          description?: string | null
          icon_url?: string | null
          id?: string
          name: string
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string | null
          icon_url?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      bank_accounts: {
        Row: {
          account_name: string
          account_number: string
          account_type: string | null
          balance: number
          bank_name: string
          created_at: string | null
          currency: string
          description: string | null
          id: string
          institution_id: string
          is_active: boolean | null
          is_default: boolean | null
          updated_at: string | null
        }
        Insert: {
          account_name: string
          account_number: string
          account_type?: string | null
          balance?: number
          bank_name: string
          created_at?: string | null
          currency?: string
          description?: string | null
          id?: string
          institution_id: string
          is_active?: boolean | null
          is_default?: boolean | null
          updated_at?: string | null
        }
        Update: {
          account_name?: string
          account_number?: string
          account_type?: string | null
          balance?: number
          bank_name?: string
          created_at?: string | null
          currency?: string
          description?: string | null
          id?: string
          institution_id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bank_accounts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_accounts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_accounts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      bank_reconciliations: {
        Row: {
          account_number: string
          bank_account_id: string
          bank_name: string
          book_balance: number
          created_at: string | null
          currency: string
          id: string
          institution_id: string
          notes: string | null
          reconciled_at: string | null
          reconciled_by: string | null
          reconciliation_status: string
          statement_balance: number
          statement_date: string
          unreconciled_items: Json | null
          updated_at: string | null
          variance: number
        }
        Insert: {
          account_number: string
          bank_account_id: string
          bank_name: string
          book_balance?: number
          created_at?: string | null
          currency?: string
          id?: string
          institution_id: string
          notes?: string | null
          reconciled_at?: string | null
          reconciled_by?: string | null
          reconciliation_status?: string
          statement_balance: number
          statement_date: string
          unreconciled_items?: Json | null
          updated_at?: string | null
          variance?: number
        }
        Update: {
          account_number?: string
          bank_account_id?: string
          bank_name?: string
          book_balance?: number
          created_at?: string | null
          currency?: string
          id?: string
          institution_id?: string
          notes?: string | null
          reconciled_at?: string | null
          reconciled_by?: string | null
          reconciliation_status?: string
          statement_balance?: number
          statement_date?: string
          unreconciled_items?: Json | null
          updated_at?: string | null
          variance?: number
        }
        Relationships: [
          {
            foreignKeyName: "bank_reconciliations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_reconciliations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_reconciliations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      bank_transactions: {
        Row: {
          amount: number
          balance_after: number
          bank_account_id: string
          category: string | null
          counterparty: string | null
          created_at: string | null
          description: string | null
          id: string
          institution_id: string
          reconciled: boolean | null
          reconciled_at: string | null
          reference_number: string | null
          transaction_date: string
          transaction_type: string
        }
        Insert: {
          amount: number
          balance_after: number
          bank_account_id: string
          category?: string | null
          counterparty?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          institution_id: string
          reconciled?: boolean | null
          reconciled_at?: string | null
          reference_number?: string | null
          transaction_date: string
          transaction_type: string
        }
        Update: {
          amount?: number
          balance_after?: number
          bank_account_id?: string
          category?: string | null
          counterparty?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          institution_id?: string
          reconciled?: boolean | null
          reconciled_at?: string | null
          reference_number?: string | null
          transaction_date?: string
          transaction_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_transactions_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_transactions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_transactions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_transactions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      batch_qa_events: {
        Row: {
          action: string
          batch_id: string
          created_at: string
          decided_by: string
          id: string
          institution_id: string
          new_status: string
          notes: string | null
          previous_status: string | null
        }
        Insert: {
          action: string
          batch_id: string
          created_at?: string
          decided_by: string
          id?: string
          institution_id: string
          new_status: string
          notes?: string | null
          previous_status?: string | null
        }
        Update: {
          action?: string
          batch_id?: string
          created_at?: string
          decided_by?: string
          id?: string
          institution_id?: string
          new_status?: string
          notes?: string | null
          previous_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "batch_qa_events_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "medicine_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_qa_events_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_qa_events_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_qa_events_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      batch_stock_movements: {
        Row: {
          batch_id: string
          created_at: string
          id: string
          institution_id: string
          movement_type: string
          notes: string | null
          performed_by: string | null
          quantity_after: number
          quantity_change: number
          reference_id: string | null
          reference_type: string | null
          unit_cost: number
        }
        Insert: {
          batch_id: string
          created_at?: string
          id?: string
          institution_id: string
          movement_type: string
          notes?: string | null
          performed_by?: string | null
          quantity_after: number
          quantity_change: number
          reference_id?: string | null
          reference_type?: string | null
          unit_cost?: number
        }
        Update: {
          batch_id?: string
          created_at?: string
          id?: string
          institution_id?: string
          movement_type?: string
          notes?: string | null
          performed_by?: string | null
          quantity_after?: number
          quantity_change?: number
          reference_id?: string | null
          reference_type?: string | null
          unit_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "batch_stock_movements_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "medicine_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_stock_movements_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_stock_movements_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_stock_movements_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      benefits: {
        Row: {
          benefit_code: string
          benefit_name: string
          benefit_type: string | null
          created_at: string | null
          description: string | null
          effective_date: string
          employee_contribution: number | null
          employer_contribution: number | null
          expiry_date: string | null
          id: string
          institution_id: string
          is_active: boolean | null
          is_taxable: boolean | null
          total_value: number | null
          updated_at: string | null
        }
        Insert: {
          benefit_code: string
          benefit_name: string
          benefit_type?: string | null
          created_at?: string | null
          description?: string | null
          effective_date: string
          employee_contribution?: number | null
          employer_contribution?: number | null
          expiry_date?: string | null
          id?: string
          institution_id: string
          is_active?: boolean | null
          is_taxable?: boolean | null
          total_value?: number | null
          updated_at?: string | null
        }
        Update: {
          benefit_code?: string
          benefit_name?: string
          benefit_type?: string | null
          created_at?: string | null
          description?: string | null
          effective_date?: string
          employee_contribution?: number | null
          employer_contribution?: number | null
          expiry_date?: string | null
          id?: string
          institution_id?: string
          is_active?: boolean | null
          is_taxable?: boolean | null
          total_value?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "benefits_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "benefits_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "benefits_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      billing_invoices: {
        Row: {
          admission_id: string | null
          balance: number | null
          created_at: string
          created_by: string
          discount: number | null
          due_date: string | null
          id: string
          institution_id: string
          insurance_claim_number: string | null
          insurance_provider: string | null
          invoice_number: string
          items: Json
          notes: string | null
          paid_amount: number | null
          patient_id: string | null
          patient_name: string
          status: Database["public"]["Enums"]["invoice_status"]
          subtotal: number
          tax: number | null
          total_amount: number
          updated_at: string
        }
        Insert: {
          admission_id?: string | null
          balance?: number | null
          created_at?: string
          created_by: string
          discount?: number | null
          due_date?: string | null
          id?: string
          institution_id: string
          insurance_claim_number?: string | null
          insurance_provider?: string | null
          invoice_number: string
          items?: Json
          notes?: string | null
          paid_amount?: number | null
          patient_id?: string | null
          patient_name: string
          status?: Database["public"]["Enums"]["invoice_status"]
          subtotal?: number
          tax?: number | null
          total_amount?: number
          updated_at?: string
        }
        Update: {
          admission_id?: string | null
          balance?: number | null
          created_at?: string
          created_by?: string
          discount?: number | null
          due_date?: string | null
          id?: string
          institution_id?: string
          insurance_claim_number?: string | null
          insurance_provider?: string | null
          invoice_number?: string
          items?: Json
          notes?: string | null
          paid_amount?: number | null
          patient_id?: string | null
          patient_name?: string
          status?: Database["public"]["Enums"]["invoice_status"]
          subtotal?: number
          tax?: number | null
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_invoices_admission_id_fkey"
            columns: ["admission_id"]
            isOneToOne: false
            referencedRelation: "hospital_admissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_invoices_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_invoices_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_invoices_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "billing_invoices_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_invoices_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          institution_id: string
          invoice_id: string
          notes: string | null
          payment_date: string
          payment_mode: Database["public"]["Enums"]["payment_mode"]
          received_by: string
          reference_number: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          institution_id: string
          invoice_id: string
          notes?: string | null
          payment_date?: string
          payment_mode?: Database["public"]["Enums"]["payment_mode"]
          received_by: string
          reference_number?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          institution_id?: string
          invoice_id?: string
          notes?: string | null
          payment_date?: string
          payment_mode?: Database["public"]["Enums"]["payment_mode"]
          received_by?: string
          reference_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "billing_payments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_payments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_payments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "billing_payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "billing_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_records: {
        Row: {
          amount: number
          created_at: string | null
          description: string
          due_date: string | null
          id: string
          paid_date: string | null
          patient_id: string
          payment_method: string | null
          status: string
          transaction_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          description: string
          due_date?: string | null
          id?: string
          paid_date?: string | null
          patient_id: string
          payment_method?: string | null
          status: string
          transaction_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          description?: string
          due_date?: string | null
          id?: string
          paid_date?: string | null
          patient_id?: string
          payment_method?: string | null
          status?: string
          transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "billing_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      biometric_devices: {
        Row: {
          connection_status: string
          created_at: string | null
          device_location: string
          device_name: string
          device_type: string
          id: string
          institution_id: string
          ip_address: string | null
          is_active: boolean
          last_sync_at: string | null
          serial_number: string | null
          updated_at: string | null
        }
        Insert: {
          connection_status?: string
          created_at?: string | null
          device_location: string
          device_name: string
          device_type: string
          id?: string
          institution_id: string
          ip_address?: string | null
          is_active?: boolean
          last_sync_at?: string | null
          serial_number?: string | null
          updated_at?: string | null
        }
        Update: {
          connection_status?: string
          created_at?: string | null
          device_location?: string
          device_name?: string
          device_type?: string
          id?: string
          institution_id?: string
          ip_address?: string | null
          is_active?: boolean
          last_sync_at?: string | null
          serial_number?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "biometric_devices_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "biometric_devices_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "biometric_devices_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      blood_bank_audit: {
        Row: {
          action: string
          blood_type: string
          component_type: string
          created_at: string
          hospital_id: string
          id: string
          issued_at: string
          issued_by: string
          notes: string | null
          patient_id: string | null
          request_id: string | null
          units_issued: number
        }
        Insert: {
          action?: string
          blood_type: string
          component_type: string
          created_at?: string
          hospital_id: string
          id?: string
          issued_at?: string
          issued_by: string
          notes?: string | null
          patient_id?: string | null
          request_id?: string | null
          units_issued: number
        }
        Update: {
          action?: string
          blood_type?: string
          component_type?: string
          created_at?: string
          hospital_id?: string
          id?: string
          issued_at?: string
          issued_by?: string
          notes?: string | null
          patient_id?: string | null
          request_id?: string | null
          units_issued?: number
        }
        Relationships: []
      }
      blood_bank_inventory: {
        Row: {
          blood_group: string | null
          blood_type: string
          component_type: string
          created_at: string | null
          donor_id: string | null
          expiry_date: string | null
          hospital_id: string
          id: string
          units_available: number
          units_reserved: number
          updated_at: string | null
        }
        Insert: {
          blood_group?: string | null
          blood_type: string
          component_type: string
          created_at?: string | null
          donor_id?: string | null
          expiry_date?: string | null
          hospital_id: string
          id?: string
          units_available?: number
          units_reserved?: number
          updated_at?: string | null
        }
        Update: {
          blood_group?: string | null
          blood_type?: string
          component_type?: string
          created_at?: string | null
          donor_id?: string | null
          expiry_date?: string | null
          hospital_id?: string
          id?: string
          units_available?: number
          units_reserved?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blood_bank_inventory_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_bank_inventory_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_bank_inventory_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      blood_bank_requests: {
        Row: {
          blood_group: string | null
          blood_type: string
          component_type: string
          created_at: string | null
          hospital_id: string
          id: string
          issued_by: string | null
          issued_date: string | null
          notes: string | null
          patient_id: string
          request_date: string | null
          request_number: string
          requested_by: string
          status: string | null
          units_required: number
          updated_at: string | null
          urgency: string | null
        }
        Insert: {
          blood_group?: string | null
          blood_type: string
          component_type: string
          created_at?: string | null
          hospital_id: string
          id?: string
          issued_by?: string | null
          issued_date?: string | null
          notes?: string | null
          patient_id: string
          request_date?: string | null
          request_number: string
          requested_by: string
          status?: string | null
          units_required: number
          updated_at?: string | null
          urgency?: string | null
        }
        Update: {
          blood_group?: string | null
          blood_type?: string
          component_type?: string
          created_at?: string | null
          hospital_id?: string
          id?: string
          issued_by?: string | null
          issued_date?: string | null
          notes?: string | null
          patient_id?: string
          request_date?: string | null
          request_number?: string
          requested_by?: string
          status?: string | null
          units_required?: number
          updated_at?: string | null
          urgency?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blood_bank_requests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_bank_requests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_bank_requests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      blood_compatibility_tests: {
        Row: {
          created_at: string | null
          donor_blood_type: string
          hospital_id: string | null
          id: string
          notes: string | null
          patient_id: string | null
          performed_at: string | null
          performed_by: string | null
          recipient_blood_type: string
          request_id: string | null
          result: string | null
          test_type: string | null
        }
        Insert: {
          created_at?: string | null
          donor_blood_type: string
          hospital_id?: string | null
          id?: string
          notes?: string | null
          patient_id?: string | null
          performed_at?: string | null
          performed_by?: string | null
          recipient_blood_type: string
          request_id?: string | null
          result?: string | null
          test_type?: string | null
        }
        Update: {
          created_at?: string | null
          donor_blood_type?: string
          hospital_id?: string | null
          id?: string
          notes?: string | null
          patient_id?: string | null
          performed_at?: string | null
          performed_by?: string | null
          recipient_blood_type?: string
          request_id?: string | null
          result?: string | null
          test_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blood_compatibility_tests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_compatibility_tests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_compatibility_tests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "blood_compatibility_tests_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_compatibility_tests_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_compatibility_tests_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_compatibility_tests_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_compatibility_tests_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "blood_bank_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      blood_donations: {
        Row: {
          blood_type: string
          collected_by: string | null
          component_type: string
          created_at: string | null
          donation_date: string | null
          donor_id: string | null
          expiry_date: string | null
          hospital_id: string | null
          id: string
          inventory_id: string | null
          screening_notes: string | null
          screening_status: string | null
          units_collected: number | null
        }
        Insert: {
          blood_type: string
          collected_by?: string | null
          component_type?: string
          created_at?: string | null
          donation_date?: string | null
          donor_id?: string | null
          expiry_date?: string | null
          hospital_id?: string | null
          id?: string
          inventory_id?: string | null
          screening_notes?: string | null
          screening_status?: string | null
          units_collected?: number | null
        }
        Update: {
          blood_type?: string
          collected_by?: string | null
          component_type?: string
          created_at?: string | null
          donation_date?: string | null
          donor_id?: string | null
          expiry_date?: string | null
          hospital_id?: string | null
          id?: string
          inventory_id?: string | null
          screening_notes?: string | null
          screening_status?: string | null
          units_collected?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "blood_donations_collected_by_fkey"
            columns: ["collected_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_donations_collected_by_fkey"
            columns: ["collected_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_donations_donor_id_fkey"
            columns: ["donor_id"]
            isOneToOne: false
            referencedRelation: "blood_donors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_donations_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_donations_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_donations_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "blood_donations_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "blood_bank_inventory"
            referencedColumns: ["id"]
          },
        ]
      }
      blood_donors: {
        Row: {
          address: string | null
          blood_type: string
          created_at: string | null
          date_of_birth: string | null
          email: string | null
          full_name: string
          gender: string | null
          hospital_id: string | null
          id: string
          is_active: boolean | null
          last_donation_date: string | null
          notes: string | null
          phone: string | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          blood_type: string
          created_at?: string | null
          date_of_birth?: string | null
          email?: string | null
          full_name: string
          gender?: string | null
          hospital_id?: string | null
          id?: string
          is_active?: boolean | null
          last_donation_date?: string | null
          notes?: string | null
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          blood_type?: string
          created_at?: string | null
          date_of_birth?: string | null
          email?: string | null
          full_name?: string
          gender?: string | null
          hospital_id?: string | null
          id?: string
          is_active?: boolean | null
          last_donation_date?: string | null
          notes?: string | null
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blood_donors_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_donors_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_donors_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      blood_types: {
        Row: {
          code: string
          created_at: string | null
          display_order: number | null
          id: string
          is_active: boolean
          name: string
        }
        Insert: {
          code: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          code?: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      booking_fees: {
        Row: {
          amount: number
          appointment_id: string
          charged_at: string | null
          created_at: string
          currency: string
          id: string
          patient_id: string
          provider_id: string
          status: string
        }
        Insert: {
          amount?: number
          appointment_id: string
          charged_at?: string | null
          created_at?: string
          currency?: string
          id?: string
          patient_id: string
          provider_id: string
          status?: string
        }
        Update: {
          amount?: number
          appointment_id?: string
          charged_at?: string | null
          created_at?: string
          currency?: string
          id?: string
          patient_id?: string
          provider_id?: string
          status?: string
        }
        Relationships: []
      }
      budget_lines: {
        Row: {
          account_id: string
          actual_amount: number
          budget_id: string
          budgeted_amount: number
          created_at: string | null
          id: string
          percentage_used: number
          period_end: string | null
          period_start: string | null
          updated_at: string | null
          variance: number
        }
        Insert: {
          account_id: string
          actual_amount?: number
          budget_id: string
          budgeted_amount: number
          created_at?: string | null
          id?: string
          percentage_used?: number
          period_end?: string | null
          period_start?: string | null
          updated_at?: string | null
          variance?: number
        }
        Update: {
          account_id?: string
          actual_amount?: number
          budget_id?: string
          budgeted_amount?: number
          created_at?: string | null
          id?: string
          percentage_used?: number
          period_end?: string | null
          period_start?: string | null
          updated_at?: string | null
          variance?: number
        }
        Relationships: [
          {
            foreignKeyName: "budget_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_lines_budget_id_fkey"
            columns: ["budget_id"]
            isOneToOne: false
            referencedRelation: "budgets"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets: {
        Row: {
          budget_name: string
          created_at: string | null
          created_by: string | null
          end_date: string
          fiscal_year: number
          id: string
          institution_id: string
          notes: string | null
          start_date: string
          status: string | null
          total_budget: number
          updated_at: string | null
        }
        Insert: {
          budget_name: string
          created_at?: string | null
          created_by?: string | null
          end_date: string
          fiscal_year: number
          id?: string
          institution_id: string
          notes?: string | null
          start_date: string
          status?: string | null
          total_budget?: number
          updated_at?: string | null
        }
        Update: {
          budget_name?: string
          created_at?: string | null
          created_by?: string | null
          end_date?: string
          fiscal_year?: number
          id?: string
          institution_id?: string
          notes?: string | null
          start_date?: string
          status?: string | null
          total_budget?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budgets_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budgets_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budgets_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budgets_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budgets_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      camp_registrations: {
        Row: {
          age: number | null
          camp_id: string
          created_at: string
          follow_up_date: string | null
          follow_up_done: boolean
          full_name: string
          gender: string | null
          id: string
          patient_id: string | null
          phone: string | null
          referral_needed: boolean
          referred_to: string | null
          screening_results: Json
          synced_to_ehr: boolean
        }
        Insert: {
          age?: number | null
          camp_id: string
          created_at?: string
          follow_up_date?: string | null
          follow_up_done?: boolean
          full_name: string
          gender?: string | null
          id?: string
          patient_id?: string | null
          phone?: string | null
          referral_needed?: boolean
          referred_to?: string | null
          screening_results?: Json
          synced_to_ehr?: boolean
        }
        Update: {
          age?: number | null
          camp_id?: string
          created_at?: string
          follow_up_date?: string | null
          follow_up_done?: boolean
          full_name?: string
          gender?: string | null
          id?: string
          patient_id?: string | null
          phone?: string | null
          referral_needed?: boolean
          referred_to?: string | null
          screening_results?: Json
          synced_to_ehr?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "camp_registrations_camp_id_fkey"
            columns: ["camp_id"]
            isOneToOne: false
            referencedRelation: "health_camps"
            referencedColumns: ["id"]
          },
        ]
      }
      care_team_assignments: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          assignment_type: string
          created_at: string | null
          expires_at: string | null
          id: string
          institution_id: string | null
          is_active: boolean | null
          notes: string | null
          patient_id: string
          role_id: string | null
          staff_id: string
          updated_at: string | null
        }
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          assignment_type: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          institution_id?: string | null
          is_active?: boolean | null
          notes?: string | null
          patient_id: string
          role_id?: string | null
          staff_id: string
          updated_at?: string | null
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          assignment_type?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          institution_id?: string | null
          is_active?: boolean | null
          notes?: string | null
          patient_id?: string
          role_id?: string | null
          staff_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "care_team_assignments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_team_assignments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_team_assignments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "care_team_assignments_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "care_team_roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_team_assignments_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_team_assignments_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      care_team_roles: {
        Row: {
          can_order_tests: boolean | null
          can_perform_procedures: boolean | null
          can_prescribe: boolean | null
          created_at: string | null
          id: string
          permissions: Json | null
          required_qualifications: Json | null
          responsibilities: Json | null
          role_name: string
          role_type: string
          updated_at: string | null
        }
        Insert: {
          can_order_tests?: boolean | null
          can_perform_procedures?: boolean | null
          can_prescribe?: boolean | null
          created_at?: string | null
          id?: string
          permissions?: Json | null
          required_qualifications?: Json | null
          responsibilities?: Json | null
          role_name: string
          role_type: string
          updated_at?: string | null
        }
        Update: {
          can_order_tests?: boolean | null
          can_perform_procedures?: boolean | null
          can_prescribe?: boolean | null
          created_at?: string | null
          id?: string
          permissions?: Json | null
          required_qualifications?: Json | null
          responsibilities?: Json | null
          role_name?: string
          role_type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      case_discussions: {
        Row: {
          case_summary: string | null
          created_at: string
          department: string | null
          discussion_date: string
          id: string
          institution_id: string
          learning_points: string | null
          presenter_id: string | null
          title: string
        }
        Insert: {
          case_summary?: string | null
          created_at?: string
          department?: string | null
          discussion_date: string
          id?: string
          institution_id: string
          learning_points?: string | null
          presenter_id?: string | null
          title: string
        }
        Update: {
          case_summary?: string | null
          created_at?: string
          department?: string | null
          discussion_date?: string
          id?: string
          institution_id?: string
          learning_points?: string | null
          presenter_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_discussions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_discussions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_discussions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "case_discussions_presenter_id_fkey"
            columns: ["presenter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_discussions_presenter_id_fkey"
            columns: ["presenter_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      chart_of_accounts: {
        Row: {
          account_code: string
          account_name: string
          account_subtype: string | null
          account_type: string
          balance_type: string | null
          created_at: string | null
          description: string | null
          id: string
          institution_id: string
          is_active: boolean | null
          is_system_account: boolean | null
          parent_account_id: string | null
          updated_at: string | null
        }
        Insert: {
          account_code: string
          account_name: string
          account_subtype?: string | null
          account_type: string
          balance_type?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          institution_id: string
          is_active?: boolean | null
          is_system_account?: boolean | null
          parent_account_id?: string | null
          updated_at?: string | null
        }
        Update: {
          account_code?: string
          account_name?: string
          account_subtype?: string | null
          account_type?: string
          balance_type?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          institution_id?: string
          is_active?: boolean | null
          is_system_account?: boolean | null
          parent_account_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chart_of_accounts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chart_of_accounts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chart_of_accounts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "chart_of_accounts_parent_account_id_fkey"
            columns: ["parent_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_attachments: {
        Row: {
          created_at: string | null
          file_name: string
          file_url: string
          id: string
          message_id: string | null
        }
        Insert: {
          created_at?: string | null
          file_name: string
          file_url: string
          id?: string
          message_id?: string | null
        }
        Update: {
          created_at?: string | null
          file_name?: string
          file_url?: string
          id?: string
          message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_attachments_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      claim_denials: {
        Row: {
          appeal_deadline: string | null
          appeal_notes: string | null
          assigned_to: string | null
          claim_id: string | null
          created_at: string
          denial_code: string | null
          denial_reason: string
          denied_amount: number
          id: string
          institution_id: string
          resolved_at: string | null
          status: string
          supporting_documents: Json | null
          updated_at: string
        }
        Insert: {
          appeal_deadline?: string | null
          appeal_notes?: string | null
          assigned_to?: string | null
          claim_id?: string | null
          created_at?: string
          denial_code?: string | null
          denial_reason: string
          denied_amount?: number
          id?: string
          institution_id: string
          resolved_at?: string | null
          status?: string
          supporting_documents?: Json | null
          updated_at?: string
        }
        Update: {
          appeal_deadline?: string | null
          appeal_notes?: string | null
          assigned_to?: string | null
          claim_id?: string | null
          created_at?: string
          denial_code?: string | null
          denial_reason?: string
          denied_amount?: number
          id?: string
          institution_id?: string
          resolved_at?: string | null
          status?: string
          supporting_documents?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "claim_denials_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "insurance_claims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claim_denials_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claim_denials_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claim_denials_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      clinic_specialty_catalog: {
        Row: {
          code: string | null
          created_at: string | null
          description: string | null
          icon_name: string | null
          id: string
          is_active: boolean | null
          name: string
        }
        Insert: {
          code?: string | null
          created_at?: string | null
          description?: string | null
          icon_name?: string | null
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          code?: string | null
          created_at?: string | null
          description?: string | null
          icon_name?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      clinical_note_templates: {
        Row: {
          category: string
          content: string
          created_at: string
          created_by: string
          id: string
          institution_id: string | null
          is_shared: boolean
          shortcut: string
          title: string
          updated_at: string
          use_count: number
        }
        Insert: {
          category?: string
          content: string
          created_at?: string
          created_by: string
          id?: string
          institution_id?: string | null
          is_shared?: boolean
          shortcut: string
          title: string
          updated_at?: string
          use_count?: number
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          created_by?: string
          id?: string
          institution_id?: string | null
          is_shared?: boolean
          shortcut?: string
          title?: string
          updated_at?: string
          use_count?: number
        }
        Relationships: []
      }
      clinical_procedures: {
        Row: {
          base_price: number
          category: string
          created_at: string | null
          default_price: number
          description: string | null
          duration_minutes: number | null
          equipment_requirements: Json | null
          id: string
          institution_id: string | null
          inventory_requirements: Json | null
          is_active: boolean | null
          procedure_code: string
          procedure_name: string
          requires_preparation: boolean | null
          requires_prior_authorization: boolean | null
          staff_requirements: Json | null
          updated_at: string | null
        }
        Insert: {
          base_price: number
          category: string
          created_at?: string | null
          default_price?: number
          description?: string | null
          duration_minutes?: number | null
          equipment_requirements?: Json | null
          id?: string
          institution_id?: string | null
          inventory_requirements?: Json | null
          is_active?: boolean | null
          procedure_code: string
          procedure_name: string
          requires_preparation?: boolean | null
          requires_prior_authorization?: boolean | null
          staff_requirements?: Json | null
          updated_at?: string | null
        }
        Update: {
          base_price?: number
          category?: string
          created_at?: string | null
          default_price?: number
          description?: string | null
          duration_minutes?: number | null
          equipment_requirements?: Json | null
          id?: string
          institution_id?: string | null
          inventory_requirements?: Json | null
          is_active?: boolean | null
          procedure_code?: string
          procedure_name?: string
          requires_preparation?: boolean | null
          requires_prior_authorization?: boolean | null
          staff_requirements?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clinical_procedures_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinical_procedures_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinical_procedures_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      clinical_tasks: {
        Row: {
          actual_duration_minutes: number | null
          assigned_by: string | null
          assigned_to: string | null
          completed_at: string | null
          created_at: string | null
          department_id: string | null
          dependencies: Json | null
          due_date: string | null
          estimated_duration_minutes: number | null
          id: string
          notes: string | null
          priority: string | null
          required_resources: Json | null
          status: string | null
          task_name: string
          task_type: string
          updated_at: string | null
          workflow_instance_id: string | null
        }
        Insert: {
          actual_duration_minutes?: number | null
          assigned_by?: string | null
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string | null
          department_id?: string | null
          dependencies?: Json | null
          due_date?: string | null
          estimated_duration_minutes?: number | null
          id?: string
          notes?: string | null
          priority?: string | null
          required_resources?: Json | null
          status?: string | null
          task_name: string
          task_type: string
          updated_at?: string | null
          workflow_instance_id?: string | null
        }
        Update: {
          actual_duration_minutes?: number | null
          assigned_by?: string | null
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string | null
          department_id?: string | null
          dependencies?: Json | null
          due_date?: string | null
          estimated_duration_minutes?: number | null
          id?: string
          notes?: string | null
          priority?: string | null
          required_resources?: Json | null
          status?: string | null
          task_name?: string
          task_type?: string
          updated_at?: string | null
          workflow_instance_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clinical_tasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinical_tasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinical_tasks_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinical_tasks_workflow_instance_id_fkey"
            columns: ["workflow_instance_id"]
            isOneToOne: false
            referencedRelation: "clinical_workflow_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      clinical_workflow_instances: {
        Row: {
          appointment_id: string | null
          completed_at: string | null
          created_at: string | null
          current_stage: string | null
          id: string
          institution_id: string | null
          notes: string | null
          patient_id: string
          stage_data: Json | null
          started_at: string | null
          started_by: string | null
          status: string | null
          template_id: string | null
          updated_at: string | null
          video_consultation_id: string | null
        }
        Insert: {
          appointment_id?: string | null
          completed_at?: string | null
          created_at?: string | null
          current_stage?: string | null
          id?: string
          institution_id?: string | null
          notes?: string | null
          patient_id: string
          stage_data?: Json | null
          started_at?: string | null
          started_by?: string | null
          status?: string | null
          template_id?: string | null
          updated_at?: string | null
          video_consultation_id?: string | null
        }
        Update: {
          appointment_id?: string | null
          completed_at?: string | null
          created_at?: string | null
          current_stage?: string | null
          id?: string
          institution_id?: string | null
          notes?: string | null
          patient_id?: string
          stage_data?: Json | null
          started_at?: string | null
          started_by?: string | null
          status?: string | null
          template_id?: string | null
          updated_at?: string | null
          video_consultation_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clinical_workflow_instances_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinical_workflow_instances_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinical_workflow_instances_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinical_workflow_instances_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "clinical_workflow_instances_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "clinical_workflow_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinical_workflow_instances_video_consultation_id_fkey"
            columns: ["video_consultation_id"]
            isOneToOne: false
            referencedRelation: "video_consultations"
            referencedColumns: ["id"]
          },
        ]
      }
      clinical_workflow_templates: {
        Row: {
          applicable_institution_types: Json | null
          auto_assign_tasks: boolean | null
          created_at: string | null
          id: string
          is_active: boolean | null
          notification_settings: Json | null
          optional_roles: Json | null
          required_roles: Json | null
          stages: Json
          template_name: string
          template_type: string
          updated_at: string | null
        }
        Insert: {
          applicable_institution_types?: Json | null
          auto_assign_tasks?: boolean | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          notification_settings?: Json | null
          optional_roles?: Json | null
          required_roles?: Json | null
          stages: Json
          template_name: string
          template_type: string
          updated_at?: string | null
        }
        Update: {
          applicable_institution_types?: Json | null
          auto_assign_tasks?: boolean | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          notification_settings?: Json | null
          optional_roles?: Json | null
          required_roles?: Json | null
          stages?: Json
          template_name?: string
          template_type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      commission_settings: {
        Row: {
          commission_percentage: number
          created_at: string
          entity_type: string
          id: string
          is_active: boolean
          updated_at: string
        }
        Insert: {
          commission_percentage?: number
          created_at?: string
          entity_type: string
          id?: string
          is_active?: boolean
          updated_at?: string
        }
        Update: {
          commission_percentage?: number
          created_at?: string
          entity_type?: string
          id?: string
          is_active?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      comprehensive_health_metrics: {
        Row: {
          created_at: string | null
          device_used: string | null
          id: string
          is_patient_entered: boolean | null
          metric_category: string
          metric_name: string
          notes: string | null
          recorded_at: string | null
          recorded_by: string | null
          reference_range_max: number | null
          reference_range_min: number | null
          status: string | null
          trend_direction: string | null
          unit: string
          user_id: string
          value: number
        }
        Insert: {
          created_at?: string | null
          device_used?: string | null
          id?: string
          is_patient_entered?: boolean | null
          metric_category: string
          metric_name: string
          notes?: string | null
          recorded_at?: string | null
          recorded_by?: string | null
          reference_range_max?: number | null
          reference_range_min?: number | null
          status?: string | null
          trend_direction?: string | null
          unit: string
          user_id: string
          value: number
        }
        Update: {
          created_at?: string | null
          device_used?: string | null
          id?: string
          is_patient_entered?: boolean | null
          metric_category?: string
          metric_name?: string
          notes?: string | null
          recorded_at?: string | null
          recorded_by?: string | null
          reference_range_max?: number | null
          reference_range_min?: number | null
          status?: string | null
          trend_direction?: string | null
          unit?: string
          user_id?: string
          value?: number
        }
        Relationships: []
      }
      comprehensive_medical_records: {
        Row: {
          attachments: string[] | null
          clinical_data: Json | null
          created_at: string | null
          description: string | null
          id: string
          institution_id: string | null
          is_private: boolean | null
          metadata: Json | null
          patient_id: string
          provider_id: string | null
          record_source: string | null
          record_type: string
          severity_level: string | null
          status: string | null
          title: string
          updated_at: string | null
          visit_date: string
        }
        Insert: {
          attachments?: string[] | null
          clinical_data?: Json | null
          created_at?: string | null
          description?: string | null
          id?: string
          institution_id?: string | null
          is_private?: boolean | null
          metadata?: Json | null
          patient_id: string
          provider_id?: string | null
          record_source?: string | null
          record_type: string
          severity_level?: string | null
          status?: string | null
          title: string
          updated_at?: string | null
          visit_date: string
        }
        Update: {
          attachments?: string[] | null
          clinical_data?: Json | null
          created_at?: string | null
          description?: string | null
          id?: string
          institution_id?: string | null
          is_private?: boolean | null
          metadata?: Json | null
          patient_id?: string
          provider_id?: string | null
          record_source?: string | null
          record_type?: string
          severity_level?: string | null
          status?: string | null
          title?: string
          updated_at?: string | null
          visit_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "comprehensive_medical_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprehensive_medical_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprehensive_medical_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      comprehensive_prescriptions: {
        Row: {
          barcode: string | null
          created_at: string | null
          digital_signature: string | null
          dosage: string
          duration_days: number | null
          expiry_date: string | null
          fulfillment_status: string | null
          generic_name: string | null
          id: string
          indication: string | null
          instructions: string
          interaction_overridden_by: string | null
          interaction_override_reason: string | null
          is_controlled_substance: boolean | null
          medication_name: string
          notes: string | null
          patient_id: string
          pharmacy_id: string | null
          prescribed_date: string
          prescription_number: string | null
          provider_id: string
          quantity: number
          refills_remaining: number | null
          status: string | null
          strength: string | null
          updated_at: string | null
        }
        Insert: {
          barcode?: string | null
          created_at?: string | null
          digital_signature?: string | null
          dosage: string
          duration_days?: number | null
          expiry_date?: string | null
          fulfillment_status?: string | null
          generic_name?: string | null
          id?: string
          indication?: string | null
          instructions: string
          interaction_overridden_by?: string | null
          interaction_override_reason?: string | null
          is_controlled_substance?: boolean | null
          medication_name: string
          notes?: string | null
          patient_id: string
          pharmacy_id?: string | null
          prescribed_date?: string
          prescription_number?: string | null
          provider_id: string
          quantity: number
          refills_remaining?: number | null
          status?: string | null
          strength?: string | null
          updated_at?: string | null
        }
        Update: {
          barcode?: string | null
          created_at?: string | null
          digital_signature?: string | null
          dosage?: string
          duration_days?: number | null
          expiry_date?: string | null
          fulfillment_status?: string | null
          generic_name?: string | null
          id?: string
          indication?: string | null
          instructions?: string
          interaction_overridden_by?: string | null
          interaction_override_reason?: string | null
          is_controlled_substance?: boolean | null
          medication_name?: string
          notes?: string | null
          patient_id?: string
          pharmacy_id?: string | null
          prescribed_date?: string
          prescription_number?: string | null
          provider_id?: string
          quantity?: number
          refills_remaining?: number | null
          status?: string | null
          strength?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comprehensive_prescriptions_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprehensive_prescriptions_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprehensive_prescriptions_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      connection_protocols_config: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          label: string
          sort_order: number
          updated_at: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          sort_order?: number
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      countries: {
        Row: {
          calling_code: number
          code: string
          compliance_requirements: Json | null
          created_at: string | null
          currency: string
          currency_code: string
          currency_symbol: string
          date_format: string
          date_time_format: string | null
          dial_code: string | null
          flag_emoji: string | null
          healthcare_system_type: string | null
          id: string
          insurance_clearing_house_api_key: string | null
          insurance_clearing_house_url: string | null
          is_active: boolean | null
          locale: string | null
          name: string
          phone_prefix: string
          settings: Json | null
          tax_rate: number | null
          time_format: string
          timezone: string | null
          updated_at: string | null
        }
        Insert: {
          calling_code?: number
          code: string
          compliance_requirements?: Json | null
          created_at?: string | null
          currency?: string
          currency_code?: string
          currency_symbol?: string
          date_format?: string
          date_time_format?: string | null
          dial_code?: string | null
          flag_emoji?: string | null
          healthcare_system_type?: string | null
          id?: string
          insurance_clearing_house_api_key?: string | null
          insurance_clearing_house_url?: string | null
          is_active?: boolean | null
          locale?: string | null
          name: string
          phone_prefix: string
          settings?: Json | null
          tax_rate?: number | null
          time_format?: string
          timezone?: string | null
          updated_at?: string | null
        }
        Update: {
          calling_code?: number
          code?: string
          compliance_requirements?: Json | null
          created_at?: string | null
          currency?: string
          currency_code?: string
          currency_symbol?: string
          date_format?: string
          date_time_format?: string | null
          dial_code?: string | null
          flag_emoji?: string | null
          healthcare_system_type?: string | null
          id?: string
          insurance_clearing_house_api_key?: string | null
          insurance_clearing_house_url?: string | null
          is_active?: boolean | null
          locale?: string | null
          name?: string
          phone_prefix?: string
          settings?: Json | null
          tax_rate?: number | null
          time_format?: string
          timezone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      country_configurations: {
        Row: {
          anc_contacts: Json
          country_code: string
          country_name: string
          created_at: string
          currency_code: string
          currency_locale: string
          currency_symbol: string
          data_protection: Json
          date_format: string
          epi_schedule: Json
          facility_licensing: Json
          income_level: string
          insurance_schemes: Json
          is_active: boolean
          languages: Json
          payment_rails: Json
          updated_at: string
          usd_reference_rate: number | null
        }
        Insert: {
          anc_contacts?: Json
          country_code: string
          country_name: string
          created_at?: string
          currency_code: string
          currency_locale?: string
          currency_symbol: string
          data_protection?: Json
          date_format?: string
          epi_schedule?: Json
          facility_licensing?: Json
          income_level?: string
          insurance_schemes?: Json
          is_active?: boolean
          languages?: Json
          payment_rails?: Json
          updated_at?: string
          usd_reference_rate?: number | null
        }
        Update: {
          anc_contacts?: Json
          country_code?: string
          country_name?: string
          created_at?: string
          currency_code?: string
          currency_locale?: string
          currency_symbol?: string
          data_protection?: Json
          date_format?: string
          epi_schedule?: Json
          facility_licensing?: Json
          income_level?: string
          insurance_schemes?: Json
          is_active?: boolean
          languages?: Json
          payment_rails?: Json
          updated_at?: string
          usd_reference_rate?: number | null
        }
        Relationships: []
      }
      country_default_tariffs: {
        Row: {
          base_price: number
          category: string
          code: string
          cost_price: number
          country_code: string
          created_at: string
          department: string | null
          effective_from: string
          id: string
          insurance_price: number | null
          name: string
          price_source: string
        }
        Insert: {
          base_price?: number
          category: string
          code: string
          cost_price?: number
          country_code: string
          created_at?: string
          department?: string | null
          effective_from?: string
          id?: string
          insurance_price?: number | null
          name: string
          price_source?: string
        }
        Update: {
          base_price?: number
          category?: string
          code?: string
          cost_price?: number
          country_code?: string
          created_at?: string
          department?: string | null
          effective_from?: string
          id?: string
          insurance_price?: number | null
          name?: string
          price_source?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_default_tariffs_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "country_configurations"
            referencedColumns: ["country_code"]
          },
        ]
      }
      country_statutory_configs: {
        Row: {
          country_code: string
          country_name: string
          created_at: string
          currency: string
          fiscal_year_start: number | null
          health_levy_rate: number | null
          id: string
          institution_id: string | null
          napsa_ceiling: number | null
          napsa_employee_rate: number | null
          napsa_employer_rate: number | null
          napsa_reduces_paye: boolean | null
          nhima_ceiling: number | null
          nhima_employee_rate: number | null
          nhima_employer_rate: number | null
          nhima_has_ceiling: boolean | null
          nhima_reduces_paye: boolean | null
          paye_band_1_limit: number | null
          paye_band_1_rate: number | null
          paye_band_2_limit: number | null
          paye_band_2_rate: number | null
          paye_band_3_limit: number | null
          paye_band_3_rate: number | null
          paye_brackets: Json | null
          paye_tax_rate: number | null
          pension_rate: number | null
          sdl_annual_threshold: number | null
          sdl_enabled: boolean | null
          sdl_rate: number | null
          updated_at: string
          vat_rate: number | null
        }
        Insert: {
          country_code?: string
          country_name?: string
          created_at?: string
          currency?: string
          fiscal_year_start?: number | null
          health_levy_rate?: number | null
          id?: string
          institution_id?: string | null
          napsa_ceiling?: number | null
          napsa_employee_rate?: number | null
          napsa_employer_rate?: number | null
          napsa_reduces_paye?: boolean | null
          nhima_ceiling?: number | null
          nhima_employee_rate?: number | null
          nhima_employer_rate?: number | null
          nhima_has_ceiling?: boolean | null
          nhima_reduces_paye?: boolean | null
          paye_band_1_limit?: number | null
          paye_band_1_rate?: number | null
          paye_band_2_limit?: number | null
          paye_band_2_rate?: number | null
          paye_band_3_limit?: number | null
          paye_band_3_rate?: number | null
          paye_brackets?: Json | null
          paye_tax_rate?: number | null
          pension_rate?: number | null
          sdl_annual_threshold?: number | null
          sdl_enabled?: boolean | null
          sdl_rate?: number | null
          updated_at?: string
          vat_rate?: number | null
        }
        Update: {
          country_code?: string
          country_name?: string
          created_at?: string
          currency?: string
          fiscal_year_start?: number | null
          health_levy_rate?: number | null
          id?: string
          institution_id?: string | null
          napsa_ceiling?: number | null
          napsa_employee_rate?: number | null
          napsa_employer_rate?: number | null
          napsa_reduces_paye?: boolean | null
          nhima_ceiling?: number | null
          nhima_employee_rate?: number | null
          nhima_employer_rate?: number | null
          nhima_has_ceiling?: boolean | null
          nhima_reduces_paye?: boolean | null
          paye_band_1_limit?: number | null
          paye_band_1_rate?: number | null
          paye_band_2_limit?: number | null
          paye_band_2_rate?: number | null
          paye_band_3_limit?: number | null
          paye_band_3_rate?: number | null
          paye_brackets?: Json | null
          paye_tax_rate?: number | null
          pension_rate?: number | null
          sdl_annual_threshold?: number | null
          sdl_enabled?: boolean | null
          sdl_rate?: number | null
          updated_at?: string
          vat_rate?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "country_statutory_configs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "country_statutory_configs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "country_statutory_configs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      courier_documents: {
        Row: {
          document_type: string
          file_url: string
          id: string
          screening_id: string
          uploaded_at: string | null
          verified: boolean
        }
        Insert: {
          document_type: string
          file_url: string
          id?: string
          screening_id: string
          uploaded_at?: string | null
          verified?: boolean
        }
        Update: {
          document_type?: string
          file_url?: string
          id?: string
          screening_id?: string
          uploaded_at?: string | null
          verified?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "courier_documents_screening_id_fkey"
            columns: ["screening_id"]
            isOneToOne: false
            referencedRelation: "courier_screenings"
            referencedColumns: ["id"]
          },
        ]
      }
      courier_incidents: {
        Row: {
          courier_id: string
          created_at: string | null
          description: string
          id: string
          incident_type: string
          resolved: boolean
          severity: string
        }
        Insert: {
          courier_id: string
          created_at?: string | null
          description: string
          id?: string
          incident_type: string
          resolved?: boolean
          severity?: string
        }
        Update: {
          courier_id?: string
          created_at?: string | null
          description?: string
          id?: string
          incident_type?: string
          resolved?: boolean
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "courier_incidents_courier_id_fkey"
            columns: ["courier_id"]
            isOneToOne: false
            referencedRelation: "couriers"
            referencedColumns: ["id"]
          },
        ]
      }
      courier_locations: {
        Row: {
          accuracy_m: number | null
          courier_id: string
          delivery_id: string | null
          id: string
          lat: number
          lng: number
          recorded_at: string
        }
        Insert: {
          accuracy_m?: number | null
          courier_id: string
          delivery_id?: string | null
          id?: string
          lat: number
          lng: number
          recorded_at?: string
        }
        Update: {
          accuracy_m?: number | null
          courier_id?: string
          delivery_id?: string | null
          id?: string
          lat?: number
          lng?: number
          recorded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courier_locations_courier_id_fkey"
            columns: ["courier_id"]
            isOneToOne: false
            referencedRelation: "couriers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courier_locations_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "delivery_tracking"
            referencedColumns: ["id"]
          },
        ]
      }
      courier_ratings: {
        Row: {
          courier_id: string
          created_at: string | null
          delivery_order_id: string
          feedback: string | null
          id: string
          package_handling: number | null
          professionalism: number | null
          rated_by: string
          rating: number
          timeliness: number | null
        }
        Insert: {
          courier_id: string
          created_at?: string | null
          delivery_order_id: string
          feedback?: string | null
          id?: string
          package_handling?: number | null
          professionalism?: number | null
          rated_by: string
          rating: number
          timeliness?: number | null
        }
        Update: {
          courier_id?: string
          created_at?: string | null
          delivery_order_id?: string
          feedback?: string | null
          id?: string
          package_handling?: number | null
          professionalism?: number | null
          rated_by?: string
          rating?: number
          timeliness?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "courier_ratings_courier_id_fkey"
            columns: ["courier_id"]
            isOneToOne: false
            referencedRelation: "couriers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courier_ratings_delivery_order_id_fkey"
            columns: ["delivery_order_id"]
            isOneToOne: false
            referencedRelation: "delivery_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      courier_screenings: {
        Row: {
          background_check_date: string | null
          background_check_status: string
          courier_id: string
          created_at: string | null
          drivers_license_expiry: string | null
          drivers_license_number: string | null
          drivers_license_url: string | null
          drivers_license_verified: boolean
          id: string
          medical_fitness_expiry: string | null
          medical_fitness_url: string | null
          medical_fitness_verified: boolean
          nrc_document_url: string | null
          nrc_verified: boolean
          nrc_verified_at: string | null
          pharmacy_approved: boolean
          pharmacy_approved_at: string | null
          platform_approved: boolean
          platform_approved_at: string | null
          rejection_reason: string | null
          screening_status: string
          training_completed: boolean
          training_completed_at: string | null
          training_score: number | null
          vehicle_inspection_date: string | null
          vehicle_inspection_passed: boolean
          vehicle_insurance_expiry: string | null
          vehicle_insurance_url: string | null
          vehicle_registration_url: string | null
        }
        Insert: {
          background_check_date?: string | null
          background_check_status?: string
          courier_id: string
          created_at?: string | null
          drivers_license_expiry?: string | null
          drivers_license_number?: string | null
          drivers_license_url?: string | null
          drivers_license_verified?: boolean
          id?: string
          medical_fitness_expiry?: string | null
          medical_fitness_url?: string | null
          medical_fitness_verified?: boolean
          nrc_document_url?: string | null
          nrc_verified?: boolean
          nrc_verified_at?: string | null
          pharmacy_approved?: boolean
          pharmacy_approved_at?: string | null
          platform_approved?: boolean
          platform_approved_at?: string | null
          rejection_reason?: string | null
          screening_status?: string
          training_completed?: boolean
          training_completed_at?: string | null
          training_score?: number | null
          vehicle_inspection_date?: string | null
          vehicle_inspection_passed?: boolean
          vehicle_insurance_expiry?: string | null
          vehicle_insurance_url?: string | null
          vehicle_registration_url?: string | null
        }
        Update: {
          background_check_date?: string | null
          background_check_status?: string
          courier_id?: string
          created_at?: string | null
          drivers_license_expiry?: string | null
          drivers_license_number?: string | null
          drivers_license_url?: string | null
          drivers_license_verified?: boolean
          id?: string
          medical_fitness_expiry?: string | null
          medical_fitness_url?: string | null
          medical_fitness_verified?: boolean
          nrc_document_url?: string | null
          nrc_verified?: boolean
          nrc_verified_at?: string | null
          pharmacy_approved?: boolean
          pharmacy_approved_at?: string | null
          platform_approved?: boolean
          platform_approved_at?: string | null
          rejection_reason?: string | null
          screening_status?: string
          training_completed?: boolean
          training_completed_at?: string | null
          training_score?: number | null
          vehicle_inspection_date?: string | null
          vehicle_inspection_passed?: boolean
          vehicle_insurance_expiry?: string | null
          vehicle_insurance_url?: string | null
          vehicle_registration_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "courier_screenings_courier_id_fkey"
            columns: ["courier_id"]
            isOneToOne: true
            referencedRelation: "couriers"
            referencedColumns: ["id"]
          },
        ]
      }
      courier_verifications: {
        Row: {
          courier_id: string
          created_at: string | null
          document_type: string
          document_url: string
          id: string
          rejection_reason: string | null
          status: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          courier_id: string
          created_at?: string | null
          document_type: string
          document_url: string
          id?: string
          rejection_reason?: string | null
          status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          courier_id?: string
          created_at?: string | null
          document_type?: string
          document_url?: string
          id?: string
          rejection_reason?: string | null
          status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "courier_verifications_courier_id_fkey"
            columns: ["courier_id"]
            isOneToOne: false
            referencedRelation: "couriers"
            referencedColumns: ["id"]
          },
        ]
      }
      couriers: {
        Row: {
          background_check_passed: boolean | null
          created_at: string | null
          current_latitude: number | null
          current_longitude: number | null
          emergency_contact: string | null
          emergency_phone: string | null
          full_name: string
          id: string
          id_number: string | null
          institution_id: string | null
          is_active: boolean
          is_available: boolean
          last_location_update: string | null
          pharmacy_id: string | null
          phone: string
          rating: number | null
          safety_training_completed: boolean | null
          total_deliveries: number
          updated_at: string | null
          user_id: string
          vehicle_plate: string | null
          vehicle_type: string
          verification_status: string | null
        }
        Insert: {
          background_check_passed?: boolean | null
          created_at?: string | null
          current_latitude?: number | null
          current_longitude?: number | null
          emergency_contact?: string | null
          emergency_phone?: string | null
          full_name: string
          id?: string
          id_number?: string | null
          institution_id?: string | null
          is_active?: boolean
          is_available?: boolean
          last_location_update?: string | null
          pharmacy_id?: string | null
          phone: string
          rating?: number | null
          safety_training_completed?: boolean | null
          total_deliveries?: number
          updated_at?: string | null
          user_id: string
          vehicle_plate?: string | null
          vehicle_type?: string
          verification_status?: string | null
        }
        Update: {
          background_check_passed?: boolean | null
          created_at?: string | null
          current_latitude?: number | null
          current_longitude?: number | null
          emergency_contact?: string | null
          emergency_phone?: string | null
          full_name?: string
          id?: string
          id_number?: string | null
          institution_id?: string | null
          is_active?: boolean
          is_available?: boolean
          last_location_update?: string | null
          pharmacy_id?: string | null
          phone?: string
          rating?: number | null
          safety_training_completed?: boolean | null
          total_deliveries?: number
          updated_at?: string | null
          user_id?: string
          vehicle_plate?: string | null
          vehicle_type?: string
          verification_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "couriers_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "couriers_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "couriers_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "couriers_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "couriers_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "couriers_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      csp_reports: {
        Row: {
          blocked_uri: string | null
          disposition: string | null
          document_uri: string | null
          effective_directive: string | null
          id: number
          line_number: number | null
          raw: Json
          received_at: string
          source_file: string | null
          user_agent: string | null
          violated_directive: string | null
        }
        Insert: {
          blocked_uri?: string | null
          disposition?: string | null
          document_uri?: string | null
          effective_directive?: string | null
          id?: never
          line_number?: number | null
          raw: Json
          received_at?: string
          source_file?: string | null
          user_agent?: string | null
          violated_directive?: string | null
        }
        Update: {
          blocked_uri?: string | null
          disposition?: string | null
          document_uri?: string | null
          effective_directive?: string | null
          id?: never
          line_number?: number | null
          raw?: Json
          received_at?: string
          source_file?: string | null
          user_agent?: string | null
          violated_directive?: string | null
        }
        Relationships: []
      }
      cssd_items: {
        Row: {
          available_quantity: number
          created_at: string | null
          department_id: string | null
          hospital_id: string
          id: string
          in_maintenance: number
          in_use_quantity: number
          item_code: string
          item_name: string
          item_type: string
          last_sterilization_date: string | null
          next_sterilization_date: string | null
          sterilization_status: string | null
          total_quantity: number
          updated_at: string | null
        }
        Insert: {
          available_quantity?: number
          created_at?: string | null
          department_id?: string | null
          hospital_id: string
          id?: string
          in_maintenance?: number
          in_use_quantity?: number
          item_code: string
          item_name: string
          item_type: string
          last_sterilization_date?: string | null
          next_sterilization_date?: string | null
          sterilization_status?: string | null
          total_quantity?: number
          updated_at?: string | null
        }
        Update: {
          available_quantity?: number
          created_at?: string | null
          department_id?: string | null
          hospital_id?: string
          id?: string
          in_maintenance?: number
          in_use_quantity?: number
          item_code?: string
          item_name?: string
          item_type?: string
          last_sterilization_date?: string | null
          next_sterilization_date?: string | null
          sterilization_status?: string | null
          total_quantity?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cssd_items_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cssd_items_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cssd_items_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cssd_items_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      cssd_transactions: {
        Row: {
          created_at: string | null
          department_id: string | null
          hospital_id: string
          id: string
          item_id: string
          notes: string | null
          performed_by: string | null
          quantity: number
          transaction_type: string
        }
        Insert: {
          created_at?: string | null
          department_id?: string | null
          hospital_id: string
          id?: string
          item_id: string
          notes?: string | null
          performed_by?: string | null
          quantity: number
          transaction_type: string
        }
        Update: {
          created_at?: string | null
          department_id?: string | null
          hospital_id?: string
          id?: string
          item_id?: string
          notes?: string | null
          performed_by?: string | null
          quantity?: number
          transaction_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "cssd_transactions_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cssd_transactions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cssd_transactions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cssd_transactions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "cssd_transactions_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "cssd_items"
            referencedColumns: ["id"]
          },
        ]
      }
      cxo_dashboard_metrics: {
        Row: {
          accounts_receivable: number | null
          average_er_wait_time: number | null
          average_lab_tat: number | null
          average_length_of_stay: number | null
          bed_occupancy_rate: number | null
          cancelled_appointments: number | null
          collection_rate: number | null
          completed_appointments: number | null
          created_at: string
          er_to_admission_rate: number | null
          er_visits: number | null
          icu_occupancy_rate: number | null
          id: string
          infection_rate: number | null
          institution_id: string
          lab_tests_completed: number | null
          lab_tests_ordered: number | null
          medication_errors: number | null
          metric_date: string
          metric_period: string
          mortality_rate: number | null
          net_income: number | null
          new_patients: number | null
          no_show_rate: number | null
          overtime_hours: number | null
          patient_satisfaction_score: number | null
          prescriptions_filled: number | null
          radiology_exams: number | null
          readmission_rate: number | null
          returning_patients: number | null
          staff_on_leave: number | null
          staff_present: number | null
          total_admissions: number | null
          total_appointments: number | null
          total_discharges: number | null
          total_expenses: number | null
          total_patients: number | null
          total_revenue: number | null
          total_staff: number | null
          updated_at: string
        }
        Insert: {
          accounts_receivable?: number | null
          average_er_wait_time?: number | null
          average_lab_tat?: number | null
          average_length_of_stay?: number | null
          bed_occupancy_rate?: number | null
          cancelled_appointments?: number | null
          collection_rate?: number | null
          completed_appointments?: number | null
          created_at?: string
          er_to_admission_rate?: number | null
          er_visits?: number | null
          icu_occupancy_rate?: number | null
          id?: string
          infection_rate?: number | null
          institution_id: string
          lab_tests_completed?: number | null
          lab_tests_ordered?: number | null
          medication_errors?: number | null
          metric_date: string
          metric_period?: string
          mortality_rate?: number | null
          net_income?: number | null
          new_patients?: number | null
          no_show_rate?: number | null
          overtime_hours?: number | null
          patient_satisfaction_score?: number | null
          prescriptions_filled?: number | null
          radiology_exams?: number | null
          readmission_rate?: number | null
          returning_patients?: number | null
          staff_on_leave?: number | null
          staff_present?: number | null
          total_admissions?: number | null
          total_appointments?: number | null
          total_discharges?: number | null
          total_expenses?: number | null
          total_patients?: number | null
          total_revenue?: number | null
          total_staff?: number | null
          updated_at?: string
        }
        Update: {
          accounts_receivable?: number | null
          average_er_wait_time?: number | null
          average_lab_tat?: number | null
          average_length_of_stay?: number | null
          bed_occupancy_rate?: number | null
          cancelled_appointments?: number | null
          collection_rate?: number | null
          completed_appointments?: number | null
          created_at?: string
          er_to_admission_rate?: number | null
          er_visits?: number | null
          icu_occupancy_rate?: number | null
          id?: string
          infection_rate?: number | null
          institution_id?: string
          lab_tests_completed?: number | null
          lab_tests_ordered?: number | null
          medication_errors?: number | null
          metric_date?: string
          metric_period?: string
          mortality_rate?: number | null
          net_income?: number | null
          new_patients?: number | null
          no_show_rate?: number | null
          overtime_hours?: number | null
          patient_satisfaction_score?: number | null
          prescriptions_filled?: number | null
          radiology_exams?: number | null
          readmission_rate?: number | null
          returning_patients?: number | null
          staff_on_leave?: number | null
          staff_present?: number | null
          total_admissions?: number | null
          total_appointments?: number | null
          total_discharges?: number | null
          total_expenses?: number | null
          total_patients?: number | null
          total_revenue?: number | null
          total_staff?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cxo_dashboard_metrics_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cxo_dashboard_metrics_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cxo_dashboard_metrics_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      data_subject_requests: {
        Row: {
          completed_at: string | null
          id: string
          metadata: Json
          notes: string | null
          request_type: string
          requested_at: string
          status: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          id?: string
          metadata?: Json
          notes?: string | null
          request_type: string
          requested_at?: string
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          metadata?: Json
          notes?: string | null
          request_type?: string
          requested_at?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      day_care_procedures: {
        Row: {
          bed_number: string | null
          created_at: string | null
          doctor_id: string | null
          estimated_duration: string | null
          hospital_id: string
          id: string
          notes: string | null
          patient_id: string
          procedure_code: string | null
          procedure_name: string
          scheduled_date: string
          scheduled_time: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          bed_number?: string | null
          created_at?: string | null
          doctor_id?: string | null
          estimated_duration?: string | null
          hospital_id: string
          id?: string
          notes?: string | null
          patient_id: string
          procedure_code?: string | null
          procedure_name: string
          scheduled_date: string
          scheduled_time: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          bed_number?: string | null
          created_at?: string | null
          doctor_id?: string | null
          estimated_duration?: string | null
          hospital_id?: string
          id?: string
          notes?: string | null
          patient_id?: string
          procedure_code?: string | null
          procedure_name?: string
          scheduled_date?: string
          scheduled_time?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "day_care_procedures_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "day_care_procedures_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "day_care_procedures_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      deliveries: {
        Row: {
          apgar_score: number | null
          attended_by: string | null
          baby_gender: string | null
          birth_weight_kg: number | null
          complications: string | null
          created_at: string
          delivery_date: string
          delivery_type: string
          id: string
          institution_id: string
          patient_id: string
        }
        Insert: {
          apgar_score?: number | null
          attended_by?: string | null
          baby_gender?: string | null
          birth_weight_kg?: number | null
          complications?: string | null
          created_at?: string
          delivery_date?: string
          delivery_type?: string
          id?: string
          institution_id: string
          patient_id: string
        }
        Update: {
          apgar_score?: number | null
          attended_by?: string | null
          baby_gender?: string | null
          birth_weight_kg?: number | null
          complications?: string | null
          created_at?: string
          delivery_date?: string
          delivery_type?: string
          id?: string
          institution_id?: string
          patient_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deliveries_attended_by_fkey"
            columns: ["attended_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_attended_by_fkey"
            columns: ["attended_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "deliveries_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_incidents: {
        Row: {
          courier_id: string | null
          created_at: string | null
          delivery_order_id: string | null
          description: string
          id: string
          incident_type: string
          photo_urls: string[] | null
          reported_by: string
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          severity: string
          status: string
        }
        Insert: {
          courier_id?: string | null
          created_at?: string | null
          delivery_order_id?: string | null
          description: string
          id?: string
          incident_type: string
          photo_urls?: string[] | null
          reported_by: string
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          status?: string
        }
        Update: {
          courier_id?: string | null
          created_at?: string | null
          delivery_order_id?: string | null
          description?: string
          id?: string
          incident_type?: string
          photo_urls?: string[] | null
          reported_by?: string
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_incidents_courier_id_fkey"
            columns: ["courier_id"]
            isOneToOne: false
            referencedRelation: "couriers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_incidents_delivery_order_id_fkey"
            columns: ["delivery_order_id"]
            isOneToOne: false
            referencedRelation: "delivery_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_orders: {
        Row: {
          actual_distance_km: number | null
          appointment_id: string | null
          assigned_at: string | null
          courier_id: string | null
          created_at: string | null
          delivered_at: string | null
          delivery_fee: number | null
          delivery_photo_required: boolean | null
          distance_km: number | null
          estimated_arrival: string | null
          id: string
          items: Json | null
          marketplace_order_id: string | null
          notes: string | null
          order_type: string
          patient_address: string | null
          patient_id: string
          patient_latitude: number | null
          patient_longitude: number | null
          patient_phone: string | null
          pharmacy_id: string | null
          picked_up_at: string | null
          pickup_address: string | null
          pickup_latitude: number | null
          pickup_longitude: number | null
          pickup_photo_required: boolean | null
          prescription_id: string | null
          provider_id: string | null
          requires_seal: boolean | null
          seal_verified: boolean | null
          status: string
          total_amount: number | null
          updated_at: string | null
        }
        Insert: {
          actual_distance_km?: number | null
          appointment_id?: string | null
          assigned_at?: string | null
          courier_id?: string | null
          created_at?: string | null
          delivered_at?: string | null
          delivery_fee?: number | null
          delivery_photo_required?: boolean | null
          distance_km?: number | null
          estimated_arrival?: string | null
          id?: string
          items?: Json | null
          marketplace_order_id?: string | null
          notes?: string | null
          order_type: string
          patient_address?: string | null
          patient_id: string
          patient_latitude?: number | null
          patient_longitude?: number | null
          patient_phone?: string | null
          pharmacy_id?: string | null
          picked_up_at?: string | null
          pickup_address?: string | null
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          pickup_photo_required?: boolean | null
          prescription_id?: string | null
          provider_id?: string | null
          requires_seal?: boolean | null
          seal_verified?: boolean | null
          status?: string
          total_amount?: number | null
          updated_at?: string | null
        }
        Update: {
          actual_distance_km?: number | null
          appointment_id?: string | null
          assigned_at?: string | null
          courier_id?: string | null
          created_at?: string | null
          delivered_at?: string | null
          delivery_fee?: number | null
          delivery_photo_required?: boolean | null
          distance_km?: number | null
          estimated_arrival?: string | null
          id?: string
          items?: Json | null
          marketplace_order_id?: string | null
          notes?: string | null
          order_type?: string
          patient_address?: string | null
          patient_id?: string
          patient_latitude?: number | null
          patient_longitude?: number | null
          patient_phone?: string | null
          pharmacy_id?: string | null
          picked_up_at?: string | null
          pickup_address?: string | null
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          pickup_photo_required?: boolean | null
          prescription_id?: string | null
          provider_id?: string | null
          requires_seal?: boolean | null
          seal_verified?: boolean | null
          status?: string
          total_amount?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_orders_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_orders_courier_id_fkey"
            columns: ["courier_id"]
            isOneToOne: false
            referencedRelation: "couriers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_orders_marketplace_order_id_fkey"
            columns: ["marketplace_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_orders_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_orders_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_orders_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      delivery_photos: {
        Row: {
          delivery_order_id: string
          id: string
          latitude: number | null
          longitude: number | null
          photo_type: string
          photo_url: string
          taken_at: string | null
          taken_by: string | null
        }
        Insert: {
          delivery_order_id: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          photo_type: string
          photo_url: string
          taken_at?: string | null
          taken_by?: string | null
        }
        Update: {
          delivery_order_id?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          photo_type?: string
          photo_url?: string
          taken_at?: string | null
          taken_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_photos_delivery_order_id_fkey"
            columns: ["delivery_order_id"]
            isOneToOne: false
            referencedRelation: "delivery_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_seals: {
        Row: {
          broken_seal_notes: string | null
          broken_seal_reported: boolean | null
          created_at: string | null
          delivery_order_id: string
          id: string
          seal_number: string
          seal_photo_url: string | null
          sealed_at: string | null
          sealed_by: string | null
          verification_photo_url: string | null
          verified_by_patient: boolean | null
          verified_intact: boolean | null
        }
        Insert: {
          broken_seal_notes?: string | null
          broken_seal_reported?: boolean | null
          created_at?: string | null
          delivery_order_id: string
          id?: string
          seal_number: string
          seal_photo_url?: string | null
          sealed_at?: string | null
          sealed_by?: string | null
          verification_photo_url?: string | null
          verified_by_patient?: boolean | null
          verified_intact?: boolean | null
        }
        Update: {
          broken_seal_notes?: string | null
          broken_seal_reported?: boolean | null
          created_at?: string | null
          delivery_order_id?: string
          id?: string
          seal_number?: string
          seal_photo_url?: string | null
          sealed_at?: string | null
          sealed_by?: string | null
          verification_photo_url?: string | null
          verified_by_patient?: boolean | null
          verified_intact?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_seals_delivery_order_id_fkey"
            columns: ["delivery_order_id"]
            isOneToOne: false
            referencedRelation: "delivery_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_status_history: {
        Row: {
          changed_by: string | null
          created_at: string | null
          delivery_order_id: string
          from_status: string | null
          id: string
          latitude: number | null
          longitude: number | null
          notes: string | null
          to_status: string
        }
        Insert: {
          changed_by?: string | null
          created_at?: string | null
          delivery_order_id: string
          from_status?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          notes?: string | null
          to_status: string
        }
        Update: {
          changed_by?: string | null
          created_at?: string | null
          delivery_order_id?: string
          from_status?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          notes?: string | null
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_status_history_delivery_order_id_fkey"
            columns: ["delivery_order_id"]
            isOneToOne: false
            referencedRelation: "delivery_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_tracking: {
        Row: {
          created_at: string | null
          delivery_time: string | null
          driver_id: string | null
          id: string
          order_id: string
          pickup_time: string | null
          status: string
          tracking_notes: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          delivery_time?: string | null
          driver_id?: string | null
          id?: string
          order_id: string
          pickup_time?: string | null
          status?: string
          tracking_notes?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          delivery_time?: string | null
          driver_id?: string | null
          id?: string
          order_id?: string
          pickup_time?: string | null
          status?: string
          tracking_notes?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_tracking_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_zones: {
        Row: {
          coordinates: Json
          created_at: string
          delivery_fee: number
          id: string
          is_active: boolean
          max_delivery_time: number
          pharmacy_id: string
          restrictions: string[] | null
          zone_name: string
        }
        Insert: {
          coordinates: Json
          created_at?: string
          delivery_fee?: number
          id?: string
          is_active?: boolean
          max_delivery_time?: number
          pharmacy_id: string
          restrictions?: string[] | null
          zone_name: string
        }
        Update: {
          coordinates?: Json
          created_at?: string
          delivery_fee?: number
          id?: string
          is_active?: boolean
          max_delivery_time?: number
          pharmacy_id?: string
          restrictions?: string[] | null
          zone_name?: string
        }
        Relationships: []
      }
      dental_charts: {
        Row: {
          chart: Json
          created_at: string
          id: string
          notes: string | null
          patient_id: string
          provider_id: string
          updated_at: string
        }
        Insert: {
          chart?: Json
          created_at?: string
          id?: string
          notes?: string | null
          patient_id: string
          provider_id: string
          updated_at?: string
        }
        Update: {
          chart?: Json
          created_at?: string
          id?: string
          notes?: string | null
          patient_id?: string
          provider_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dental_charts_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dental_charts_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dental_charts_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dental_charts_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      department_staff: {
        Row: {
          department_id: string
          id: string
          is_active: boolean | null
          joined_at: string | null
          role: string
          staff_id: string
        }
        Insert: {
          department_id: string
          id?: string
          is_active?: boolean | null
          joined_at?: string | null
          role: string
          staff_id: string
        }
        Update: {
          department_id?: string
          id?: string
          is_active?: boolean | null
          joined_at?: string | null
          role?: string
          staff_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "department_staff_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          code: string
          created_at: string | null
          description: string | null
          head_id: string | null
          id: string
          is_active: boolean | null
          name: string
          updated_at: string | null
        }
        Insert: {
          code: string
          created_at?: string | null
          description?: string | null
          head_id?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          description?: string | null
          head_id?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      device_alerts: {
        Row: {
          acknowledged: boolean | null
          acknowledged_at: string | null
          alert_type: string
          device_id: string
          id: string
          message: string
          severity: string
          triggered_at: string | null
        }
        Insert: {
          acknowledged?: boolean | null
          acknowledged_at?: string | null
          alert_type: string
          device_id: string
          id?: string
          message: string
          severity: string
          triggered_at?: string | null
        }
        Update: {
          acknowledged?: boolean | null
          acknowledged_at?: string | null
          alert_type?: string
          device_id?: string
          id?: string
          message?: string
          severity?: string
          triggered_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "device_alerts_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "iot_devices"
            referencedColumns: ["id"]
          },
        ]
      }
      device_data_feeds: {
        Row: {
          acknowledged: boolean
          acknowledged_by: string | null
          created_at: string
          data_type: string
          data_value: Json
          device_id: string
          id: string
          institution_id: string
          is_critical: boolean
          patient_id: string | null
          recorded_at: string
          unit: string | null
        }
        Insert: {
          acknowledged?: boolean
          acknowledged_by?: string | null
          created_at?: string
          data_type: string
          data_value: Json
          device_id: string
          id?: string
          institution_id: string
          is_critical?: boolean
          patient_id?: string | null
          recorded_at?: string
          unit?: string | null
        }
        Update: {
          acknowledged?: boolean
          acknowledged_by?: string | null
          created_at?: string
          data_type?: string
          data_value?: Json
          device_id?: string
          id?: string
          institution_id?: string
          is_critical?: boolean
          patient_id?: string | null
          recorded_at?: string
          unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "device_data_feeds_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "institution_devices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "device_data_feeds_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "device_data_feeds_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "device_data_feeds_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      device_types_config: {
        Row: {
          created_at: string
          icon_name: string | null
          id: string
          is_active: boolean
          label: string
          sort_order: number
          updated_at: string
          value: string
        }
        Insert: {
          created_at?: string
          icon_name?: string | null
          id?: string
          is_active?: boolean
          label: string
          sort_order?: number
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          icon_name?: string | null
          id?: string
          is_active?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      diagnostic_orders: {
        Row: {
          appointment_id: string | null
          clinical_indication: string | null
          created_at: string | null
          id: string
          institution_id: string | null
          notes: string | null
          order_number: string
          order_type: string
          ordered_at: string | null
          ordering_provider_id: string
          patient_id: string
          priority: string | null
          requested_tests: Json
          required_by: string | null
          results_available_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string | null
          updated_at: string | null
          video_consultation_id: string | null
        }
        Insert: {
          appointment_id?: string | null
          clinical_indication?: string | null
          created_at?: string | null
          id?: string
          institution_id?: string | null
          notes?: string | null
          order_number: string
          order_type: string
          ordered_at?: string | null
          ordering_provider_id: string
          patient_id: string
          priority?: string | null
          requested_tests: Json
          required_by?: string | null
          results_available_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          updated_at?: string | null
          video_consultation_id?: string | null
        }
        Update: {
          appointment_id?: string | null
          clinical_indication?: string | null
          created_at?: string | null
          id?: string
          institution_id?: string | null
          notes?: string | null
          order_number?: string
          order_type?: string
          ordered_at?: string | null
          ordering_provider_id?: string
          patient_id?: string
          priority?: string | null
          requested_tests?: Json
          required_by?: string | null
          results_available_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          updated_at?: string | null
          video_consultation_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "diagnostic_orders_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diagnostic_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diagnostic_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diagnostic_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "diagnostic_orders_ordering_provider_id_fkey"
            columns: ["ordering_provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diagnostic_orders_ordering_provider_id_fkey"
            columns: ["ordering_provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diagnostic_orders_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diagnostic_orders_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diagnostic_orders_video_consultation_id_fkey"
            columns: ["video_consultation_id"]
            isOneToOne: false
            referencedRelation: "video_consultations"
            referencedColumns: ["id"]
          },
        ]
      }
      diet_meals: {
        Row: {
          calories: number | null
          carbs: number | null
          created_at: string | null
          diet_plan_id: string
          fat: number | null
          id: string
          items: string
          meal_date: string
          meal_type: string
          protein: number | null
          status: string | null
        }
        Insert: {
          calories?: number | null
          carbs?: number | null
          created_at?: string | null
          diet_plan_id: string
          fat?: number | null
          id?: string
          items: string
          meal_date: string
          meal_type: string
          protein?: number | null
          status?: string | null
        }
        Update: {
          calories?: number | null
          carbs?: number | null
          created_at?: string | null
          diet_plan_id?: string
          fat?: number | null
          id?: string
          items?: string
          meal_date?: string
          meal_type?: string
          protein?: number | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "diet_meals_diet_plan_id_fkey"
            columns: ["diet_plan_id"]
            isOneToOne: false
            referencedRelation: "diet_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      diet_plans: {
        Row: {
          admission_id: string | null
          allergies: string | null
          created_at: string | null
          diet_type: string
          end_date: string | null
          hospital_id: string
          id: string
          notes: string | null
          patient_id: string
          preferences: string | null
          prescribed_by: string | null
          restrictions: string | null
          start_date: string
          updated_at: string | null
        }
        Insert: {
          admission_id?: string | null
          allergies?: string | null
          created_at?: string | null
          diet_type: string
          end_date?: string | null
          hospital_id: string
          id?: string
          notes?: string | null
          patient_id: string
          preferences?: string | null
          prescribed_by?: string | null
          restrictions?: string | null
          start_date?: string
          updated_at?: string | null
        }
        Update: {
          admission_id?: string | null
          allergies?: string | null
          created_at?: string | null
          diet_type?: string
          end_date?: string | null
          hospital_id?: string
          id?: string
          notes?: string | null
          patient_id?: string
          preferences?: string | null
          prescribed_by?: string | null
          restrictions?: string | null
          start_date?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "diet_plans_admission_id_fkey"
            columns: ["admission_id"]
            isOneToOne: false
            referencedRelation: "hospital_admissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diet_plans_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diet_plans_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diet_plans_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      digital_signatures: {
        Row: {
          created_at: string | null
          document_type: string
          id: string
          provider_id: string
          signature_data: string
        }
        Insert: {
          created_at?: string | null
          document_type: string
          id?: string
          provider_id: string
          signature_data: string
        }
        Update: {
          created_at?: string | null
          document_type?: string
          id?: string
          provider_id?: string
          signature_data?: string
        }
        Relationships: [
          {
            foreignKeyName: "digital_signatures_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "digital_signatures_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      discharge_checklists: {
        Row: {
          admission_id: string
          all_cleared: boolean | null
          billing_clearance: boolean | null
          billing_cleared_at: string | null
          billing_cleared_by: string | null
          created_at: string | null
          discharge_summary_clearance: boolean | null
          education_completed_at: string | null
          education_completed_by: string | null
          hospital_id: string
          id: string
          medical_clearance: boolean | null
          medical_cleared_at: string | null
          medical_cleared_by: string | null
          medication_reconciled_at: string | null
          medication_reconciled_by: string | null
          medication_reconciliation: boolean | null
          nursing_clearance: boolean | null
          nursing_cleared_at: string | null
          nursing_cleared_by: string | null
          patient_education_completed: boolean | null
          patient_id: string
          summary_cleared_at: string | null
          summary_cleared_by: string | null
          updated_at: string | null
        }
        Insert: {
          admission_id: string
          all_cleared?: boolean | null
          billing_clearance?: boolean | null
          billing_cleared_at?: string | null
          billing_cleared_by?: string | null
          created_at?: string | null
          discharge_summary_clearance?: boolean | null
          education_completed_at?: string | null
          education_completed_by?: string | null
          hospital_id: string
          id?: string
          medical_clearance?: boolean | null
          medical_cleared_at?: string | null
          medical_cleared_by?: string | null
          medication_reconciled_at?: string | null
          medication_reconciled_by?: string | null
          medication_reconciliation?: boolean | null
          nursing_clearance?: boolean | null
          nursing_cleared_at?: string | null
          nursing_cleared_by?: string | null
          patient_education_completed?: boolean | null
          patient_id: string
          summary_cleared_at?: string | null
          summary_cleared_by?: string | null
          updated_at?: string | null
        }
        Update: {
          admission_id?: string
          all_cleared?: boolean | null
          billing_clearance?: boolean | null
          billing_cleared_at?: string | null
          billing_cleared_by?: string | null
          created_at?: string | null
          discharge_summary_clearance?: boolean | null
          education_completed_at?: string | null
          education_completed_by?: string | null
          hospital_id?: string
          id?: string
          medical_clearance?: boolean | null
          medical_cleared_at?: string | null
          medical_cleared_by?: string | null
          medication_reconciled_at?: string | null
          medication_reconciled_by?: string | null
          medication_reconciliation?: boolean | null
          nursing_clearance?: boolean | null
          nursing_cleared_at?: string | null
          nursing_cleared_by?: string | null
          patient_education_completed?: boolean | null
          patient_id?: string
          summary_cleared_at?: string | null
          summary_cleared_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "discharge_checklists_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discharge_checklists_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discharge_checklists_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      disciplinary_records: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by_employee: boolean | null
          action_date: string | null
          action_taken: string | null
          created_at: string | null
          description: string
          document_url: string | null
          employee_id: string
          id: string
          incident_date: string
          incident_type: string
          reported_by: string | null
          severity: string | null
          updated_at: string | null
        }
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by_employee?: boolean | null
          action_date?: string | null
          action_taken?: string | null
          created_at?: string | null
          description: string
          document_url?: string | null
          employee_id: string
          id?: string
          incident_date: string
          incident_type: string
          reported_by?: string | null
          severity?: string | null
          updated_at?: string | null
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by_employee?: boolean | null
          action_date?: string | null
          action_taken?: string | null
          created_at?: string | null
          description?: string
          document_url?: string | null
          employee_id?: string
          id?: string
          incident_date?: string
          incident_type?: string
          reported_by?: string | null
          severity?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "disciplinary_records_reported_by_fkey"
            columns: ["reported_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disciplinary_records_reported_by_fkey"
            columns: ["reported_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      doctor_fraction_earnings: {
        Row: {
          appointment_id: string | null
          billing_id: string | null
          created_at: string | null
          doctor_amount: number | null
          doctor_id: string
          doctor_percentage: number
          gross_amount: number
          id: string
          institution_amount: number | null
          institution_id: string
          paid_at: string | null
          procedure_category: string | null
          procedure_name: string
          rule_id: string | null
          source_split_id: string | null
          status: string | null
        }
        Insert: {
          appointment_id?: string | null
          billing_id?: string | null
          created_at?: string | null
          doctor_amount?: number | null
          doctor_id: string
          doctor_percentage: number
          gross_amount: number
          id?: string
          institution_amount?: number | null
          institution_id: string
          paid_at?: string | null
          procedure_category?: string | null
          procedure_name: string
          rule_id?: string | null
          source_split_id?: string | null
          status?: string | null
        }
        Update: {
          appointment_id?: string | null
          billing_id?: string | null
          created_at?: string | null
          doctor_amount?: number | null
          doctor_id?: string
          doctor_percentage?: number
          gross_amount?: number
          id?: string
          institution_amount?: number | null
          institution_id?: string
          paid_at?: string | null
          procedure_category?: string | null
          procedure_name?: string
          rule_id?: string | null
          source_split_id?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "doctor_fraction_earnings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "doctor_fraction_earnings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "doctor_fraction_earnings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "doctor_fraction_earnings_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "doctor_fraction_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "doctor_fraction_earnings_source_split_id_fkey"
            columns: ["source_split_id"]
            isOneToOne: false
            referencedRelation: "payment_splits"
            referencedColumns: ["id"]
          },
        ]
      }
      doctor_fraction_rules: {
        Row: {
          created_at: string | null
          created_by: string | null
          doctor_id: string
          doctor_percentage: number
          effective_from: string | null
          effective_to: string | null
          id: string
          institution_id: string
          institution_percentage: number | null
          is_active: boolean | null
          procedure_category: string | null
          procedure_code: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          doctor_id: string
          doctor_percentage: number
          effective_from?: string | null
          effective_to?: string | null
          id?: string
          institution_id: string
          institution_percentage?: number | null
          is_active?: boolean | null
          procedure_category?: string | null
          procedure_code?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          doctor_id?: string
          doctor_percentage?: number
          effective_from?: string | null
          effective_to?: string | null
          id?: string
          institution_id?: string
          institution_percentage?: number | null
          is_active?: boolean | null
          procedure_category?: string | null
          procedure_code?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "doctor_fraction_rules_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "doctor_fraction_rules_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "doctor_fraction_rules_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      drug_interactions: {
        Row: {
          clinical_effect: string | null
          created_at: string | null
          description: string
          drug_a: string
          drug_b: string
          id: string
          interaction_type: string
          management: string | null
          severity: string
        }
        Insert: {
          clinical_effect?: string | null
          created_at?: string | null
          description: string
          drug_a: string
          drug_b: string
          id?: string
          interaction_type?: string
          management?: string | null
          severity?: string
        }
        Update: {
          clinical_effect?: string | null
          created_at?: string | null
          description?: string
          drug_a?: string
          drug_b?: string
          id?: string
          interaction_type?: string
          management?: string | null
          severity?: string
        }
        Relationships: []
      }
      drug_risk_levels: {
        Row: {
          created_at: string | null
          drug_name: string
          generic_name: string | null
          id: string
          risk_category: string | null
          risk_level: string
          special_instructions: string | null
        }
        Insert: {
          created_at?: string | null
          drug_name: string
          generic_name?: string | null
          id?: string
          risk_category?: string | null
          risk_level?: string
          special_instructions?: string | null
        }
        Update: {
          created_at?: string | null
          drug_name?: string
          generic_name?: string | null
          id?: string
          risk_category?: string | null
          risk_level?: string
          special_instructions?: string | null
        }
        Relationships: []
      }
      drug_stock_items: {
        Row: {
          batch_number: string | null
          created_at: string
          dosage_form: string | null
          drug_name: string
          expiry_date: string | null
          generic_name: string | null
          id: string
          institution_id: string
          quantity: number
          reorder_level: number | null
          strength: string | null
          supplier: string | null
          unit: string | null
          unit_cost: number | null
        }
        Insert: {
          batch_number?: string | null
          created_at?: string
          dosage_form?: string | null
          drug_name: string
          expiry_date?: string | null
          generic_name?: string | null
          id?: string
          institution_id: string
          quantity?: number
          reorder_level?: number | null
          strength?: string | null
          supplier?: string | null
          unit?: string | null
          unit_cost?: number | null
        }
        Update: {
          batch_number?: string | null
          created_at?: string
          dosage_form?: string | null
          drug_name?: string
          expiry_date?: string | null
          generic_name?: string | null
          id?: string
          institution_id?: string
          quantity?: number
          reorder_level?: number | null
          strength?: string | null
          supplier?: string | null
          unit?: string | null
          unit_cost?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "drug_stock_items_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "drug_stock_items_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "drug_stock_items_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      drug_stock_movements: {
        Row: {
          created_at: string
          drug_stock_item_id: string
          id: string
          institution_id: string
          movement_type: string
          performed_by: string | null
          quantity: number
          quantity_after: number | null
          quantity_before: number | null
          reason: string | null
        }
        Insert: {
          created_at?: string
          drug_stock_item_id: string
          id?: string
          institution_id: string
          movement_type: string
          performed_by?: string | null
          quantity: number
          quantity_after?: number | null
          quantity_before?: number | null
          reason?: string | null
        }
        Update: {
          created_at?: string
          drug_stock_item_id?: string
          id?: string
          institution_id?: string
          movement_type?: string
          performed_by?: string | null
          quantity?: number
          quantity_after?: number | null
          quantity_before?: number | null
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "drug_stock_movements_drug_stock_item_id_fkey"
            columns: ["drug_stock_item_id"]
            isOneToOne: false
            referencedRelation: "drug_stock_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "drug_stock_movements_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "drug_stock_movements_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "drug_stock_movements_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "drug_stock_movements_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "drug_stock_movements_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      email_campaign_recipients: {
        Row: {
          campaign_id: string
          created_at: string
          email: string
          error_message: string | null
          id: string
          patient_id: string | null
          sent_at: string | null
          status: string
        }
        Insert: {
          campaign_id: string
          created_at?: string
          email: string
          error_message?: string | null
          id?: string
          patient_id?: string | null
          sent_at?: string | null
          status?: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          email?: string
          error_message?: string | null
          id?: string
          patient_id?: string | null
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_campaign_recipients_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      email_campaigns: {
        Row: {
          body_html: string
          created_at: string
          created_by: string | null
          failed_count: number
          id: string
          institution_id: string
          name: string
          scheduled_at: string | null
          sent_count: number
          status: string
          subject: string
          target_audience: Json
          updated_at: string
        }
        Insert: {
          body_html: string
          created_at?: string
          created_by?: string | null
          failed_count?: number
          id?: string
          institution_id: string
          name: string
          scheduled_at?: string | null
          sent_count?: number
          status?: string
          subject: string
          target_audience?: Json
          updated_at?: string
        }
        Update: {
          body_html?: string
          created_at?: string
          created_by?: string | null
          failed_count?: number
          id?: string
          institution_id?: string
          name?: string
          scheduled_at?: string | null
          sent_count?: number
          status?: string
          subject?: string
          target_audience?: Json
          updated_at?: string
        }
        Relationships: []
      }
      emergency_access_grants: {
        Row: {
          clinician_id: string
          created_at: string
          expires_at: string
          granted_at: string
          id: string
          patient_id: string
          reason: string
          revoked_at: string | null
          revoked_by: string | null
        }
        Insert: {
          clinician_id: string
          created_at?: string
          expires_at?: string
          granted_at?: string
          id?: string
          patient_id: string
          reason: string
          revoked_at?: string | null
          revoked_by?: string | null
        }
        Update: {
          clinician_id?: string
          created_at?: string
          expires_at?: string
          granted_at?: string
          id?: string
          patient_id?: string
          reason?: string
          revoked_at?: string | null
          revoked_by?: string | null
        }
        Relationships: []
      }
      emergency_cases: {
        Row: {
          arrival_mode: string | null
          arrival_time: string | null
          assigned_doctor_id: string | null
          case_number: string
          chief_complaint: string
          created_at: string | null
          hospital_id: string
          id: string
          notes: string | null
          patient_id: string | null
          status: string | null
          triage_level: string
          updated_at: string | null
          vitals: Json | null
        }
        Insert: {
          arrival_mode?: string | null
          arrival_time?: string | null
          assigned_doctor_id?: string | null
          case_number: string
          chief_complaint: string
          created_at?: string | null
          hospital_id: string
          id?: string
          notes?: string | null
          patient_id?: string | null
          status?: string | null
          triage_level: string
          updated_at?: string | null
          vitals?: Json | null
        }
        Update: {
          arrival_mode?: string | null
          arrival_time?: string | null
          assigned_doctor_id?: string | null
          case_number?: string
          chief_complaint?: string
          created_at?: string | null
          hospital_id?: string
          id?: string
          notes?: string | null
          patient_id?: string | null
          status?: string | null
          triage_level?: string
          updated_at?: string | null
          vitals?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "emergency_cases_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_cases_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_cases_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      emergency_contacts: {
        Row: {
          address: string | null
          created_at: string | null
          email: string | null
          id: string
          is_primary: boolean | null
          name: string
          patient_id: string
          phone: string
          relationship: string
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_primary?: boolean | null
          name: string
          patient_id: string
          phone: string
          relationship: string
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_primary?: boolean | null
          name?: string
          patient_id?: string
          phone?: string
          relationship?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "emergency_contacts_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_contacts_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      emergency_events: {
        Row: {
          created_at: string
          id: string
          latitude: number | null
          longitude: number | null
          message: string | null
          patient_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          message?: string | null
          patient_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          message?: string | null
          patient_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      emergency_protocols: {
        Row: {
          condition_description: string
          created_at: string | null
          emergency_contact_ids: string[] | null
          emergency_instructions: string
          emergency_medications: string[] | null
          healthcare_provider_contact: string | null
          id: string
          is_active: boolean | null
          medications_to_avoid: string[] | null
          patient_id: string
          priority_level: number | null
          protocol_type: string
          special_considerations: string | null
          updated_at: string | null
        }
        Insert: {
          condition_description: string
          created_at?: string | null
          emergency_contact_ids?: string[] | null
          emergency_instructions: string
          emergency_medications?: string[] | null
          healthcare_provider_contact?: string | null
          id?: string
          is_active?: boolean | null
          medications_to_avoid?: string[] | null
          patient_id: string
          priority_level?: number | null
          protocol_type: string
          special_considerations?: string | null
          updated_at?: string | null
        }
        Update: {
          condition_description?: string
          created_at?: string | null
          emergency_contact_ids?: string[] | null
          emergency_instructions?: string
          emergency_medications?: string[] | null
          healthcare_provider_contact?: string | null
          id?: string
          is_active?: boolean | null
          medications_to_avoid?: string[] | null
          patient_id?: string
          priority_level?: number | null
          protocol_type?: string
          special_considerations?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      emergency_services: {
        Row: {
          available24h: boolean | null
          created_at: string | null
          description: string | null
          id: string
          name: string
          phone: string
          type: string
        }
        Insert: {
          available24h?: boolean | null
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          phone: string
          type: string
        }
        Update: {
          available24h?: boolean | null
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          phone?: string
          type?: string
        }
        Relationships: []
      }
      emergency_services_config: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          phone: string
          service_type: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          phone: string
          service_type: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          phone?: string
          service_type?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      employee_benefits: {
        Row: {
          benefit_id: string
          coverage_details: Json | null
          created_at: string | null
          employee_id: string
          enrollment_date: string
          id: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          benefit_id: string
          coverage_details?: Json | null
          created_at?: string | null
          employee_id: string
          enrollment_date?: string
          id?: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          benefit_id?: string
          coverage_details?: Json | null
          created_at?: string | null
          employee_id?: string
          enrollment_date?: string
          id?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_benefits_benefit_id_fkey"
            columns: ["benefit_id"]
            isOneToOne: false
            referencedRelation: "benefits"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_payroll: {
        Row: {
          allowances: number
          basic_salary: number
          created_at: string | null
          deductions: number
          employee_id: string
          gross_pay: number
          id: string
          institution_id: string
          month: string
          napsa_employee: number
          napsa_employer: number
          net_pay: number
          nhima_employee: number
          nhima_employer: number
          notes: string | null
          paye_tax: number
          processed_at: string | null
          processed_by: string | null
          status: string
          updated_at: string | null
          year: number
        }
        Insert: {
          allowances?: number
          basic_salary: number
          created_at?: string | null
          deductions?: number
          employee_id: string
          gross_pay: number
          id?: string
          institution_id: string
          month: string
          napsa_employee?: number
          napsa_employer?: number
          net_pay: number
          nhima_employee?: number
          nhima_employer?: number
          notes?: string | null
          paye_tax?: number
          processed_at?: string | null
          processed_by?: string | null
          status?: string
          updated_at?: string | null
          year: number
        }
        Update: {
          allowances?: number
          basic_salary?: number
          created_at?: string | null
          deductions?: number
          employee_id?: string
          gross_pay?: number
          id?: string
          institution_id?: string
          month?: string
          napsa_employee?: number
          napsa_employer?: number
          net_pay?: number
          nhima_employee?: number
          nhima_employer?: number
          notes?: string | null
          paye_tax?: number
          processed_at?: string | null
          processed_by?: string | null
          status?: string
          updated_at?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "employee_payroll_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_payroll_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_payroll_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_payroll_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_payroll_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      employee_records: {
        Row: {
          contract_end_date: string | null
          created_at: string | null
          department_id: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          emergency_contact_relationship: string | null
          employee_number: string
          employment_status: string | null
          employment_type: string | null
          hire_date: string
          id: string
          institution_id: string
          job_grade: string | null
          job_title: string
          notes: string | null
          pay_frequency: string | null
          probation_end_date: string | null
          reporting_manager_id: string | null
          salary: number | null
          salary_currency: string | null
          staff_id: string
          updated_at: string | null
          work_hours_per_week: number | null
          work_location: string | null
        }
        Insert: {
          contract_end_date?: string | null
          created_at?: string | null
          department_id?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relationship?: string | null
          employee_number: string
          employment_status?: string | null
          employment_type?: string | null
          hire_date: string
          id?: string
          institution_id: string
          job_grade?: string | null
          job_title: string
          notes?: string | null
          pay_frequency?: string | null
          probation_end_date?: string | null
          reporting_manager_id?: string | null
          salary?: number | null
          salary_currency?: string | null
          staff_id: string
          updated_at?: string | null
          work_hours_per_week?: number | null
          work_location?: string | null
        }
        Update: {
          contract_end_date?: string | null
          created_at?: string | null
          department_id?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relationship?: string | null
          employee_number?: string
          employment_status?: string | null
          employment_type?: string | null
          hire_date?: string
          id?: string
          institution_id?: string
          job_grade?: string | null
          job_title?: string
          notes?: string | null
          pay_frequency?: string | null
          probation_end_date?: string | null
          reporting_manager_id?: string | null
          salary?: number | null
          salary_currency?: string | null
          staff_id?: string
          updated_at?: string | null
          work_hours_per_week?: number | null
          work_location?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_records_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "employee_records_reporting_manager_id_fkey"
            columns: ["reporting_manager_id"]
            isOneToOne: false
            referencedRelation: "institution_staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_records_reporting_manager_id_fkey"
            columns: ["reporting_manager_id"]
            isOneToOne: false
            referencedRelation: "institution_staff_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_records_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "institution_staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_records_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "institution_staff_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      employment_types_config: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          label: string
          sort_order: number
          updated_at: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          sort_order?: number
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      equipment_share_requests: {
        Row: {
          asset_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          notes: string | null
          owner_institution_id: string
          purpose: string | null
          requested_by: string
          requested_date: string | null
          requester_institution_id: string
          status: string
          updated_at: string
        }
        Insert: {
          asset_id: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          notes?: string | null
          owner_institution_id: string
          purpose?: string | null
          requested_by: string
          requested_date?: string | null
          requester_institution_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          asset_id?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          notes?: string | null
          owner_institution_id?: string
          purpose?: string | null
          requested_by?: string
          requested_date?: string | null
          requester_institution_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "equipment_share_requests_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "asset_register"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipment_share_requests_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "shareable_equipment"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipment_share_requests_owner_institution_id_fkey"
            columns: ["owner_institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipment_share_requests_owner_institution_id_fkey"
            columns: ["owner_institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipment_share_requests_owner_institution_id_fkey"
            columns: ["owner_institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "equipment_share_requests_requester_institution_id_fkey"
            columns: ["requester_institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipment_share_requests_requester_institution_id_fkey"
            columns: ["requester_institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipment_share_requests_requester_institution_id_fkey"
            columns: ["requester_institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      exchange_rates: {
        Row: {
          created_at: string
          from_currency: string
          id: string
          rate: number
          source: string
          to_currency: string
          valid_from: string
          valid_until: string
        }
        Insert: {
          created_at?: string
          from_currency: string
          id?: string
          rate: number
          source: string
          to_currency: string
          valid_from: string
          valid_until: string
        }
        Update: {
          created_at?: string
          from_currency?: string
          id?: string
          rate?: number
          source?: string
          to_currency?: string
          valid_from?: string
          valid_until?: string
        }
        Relationships: []
      }
      expense_categories: {
        Row: {
          category_code: string
          category_name: string
          created_at: string | null
          description: string | null
          id: string
          institution_id: string
          is_active: boolean | null
          parent_category_id: string | null
          updated_at: string | null
        }
        Insert: {
          category_code: string
          category_name: string
          created_at?: string | null
          description?: string | null
          id?: string
          institution_id: string
          is_active?: boolean | null
          parent_category_id?: string | null
          updated_at?: string | null
        }
        Update: {
          category_code?: string
          category_name?: string
          created_at?: string | null
          description?: string | null
          id?: string
          institution_id?: string
          is_active?: boolean | null
          parent_category_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expense_categories_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expense_categories_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expense_categories_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "expense_categories_parent_category_id_fkey"
            columns: ["parent_category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          account_id: string | null
          amount: number
          approved_at: string | null
          approved_by: string | null
          category_id: string | null
          created_at: string | null
          currency: string
          description: string
          expense_date: string
          expense_number: string
          id: string
          institution_id: string
          paid_at: string | null
          paid_by: string | null
          payment_method: string | null
          receipt_url: string | null
          reference_number: string | null
          status: string | null
          updated_at: string | null
          vendor: string | null
        }
        Insert: {
          account_id?: string | null
          amount: number
          approved_at?: string | null
          approved_by?: string | null
          category_id?: string | null
          created_at?: string | null
          currency?: string
          description: string
          expense_date?: string
          expense_number: string
          id?: string
          institution_id: string
          paid_at?: string | null
          paid_by?: string | null
          payment_method?: string | null
          receipt_url?: string | null
          reference_number?: string | null
          status?: string | null
          updated_at?: string | null
          vendor?: string | null
        }
        Update: {
          account_id?: string | null
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          category_id?: string | null
          created_at?: string | null
          currency?: string
          description?: string
          expense_date?: string
          expense_number?: string
          id?: string
          institution_id?: string
          paid_at?: string | null
          paid_by?: string | null
          payment_method?: string | null
          receipt_url?: string | null
          reference_number?: string | null
          status?: string | null
          updated_at?: string | null
          vendor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expenses_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "expenses_paid_by_fkey"
            columns: ["paid_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_paid_by_fkey"
            columns: ["paid_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      eye_examinations: {
        Row: {
          created_at: string | null
          id: string
          institution_id: string | null
          notes: string | null
          od_axis: string | null
          od_cylinder: string | null
          od_iop: string | null
          od_sphere: string | null
          od_visual_acuity: string | null
          os_axis: string | null
          os_cylinder: string | null
          os_iop: string | null
          os_sphere: string | null
          os_visual_acuity: string | null
          patient_id: string
          provider_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          institution_id?: string | null
          notes?: string | null
          od_axis?: string | null
          od_cylinder?: string | null
          od_iop?: string | null
          od_sphere?: string | null
          od_visual_acuity?: string | null
          os_axis?: string | null
          os_cylinder?: string | null
          os_iop?: string | null
          os_sphere?: string | null
          os_visual_acuity?: string | null
          patient_id: string
          provider_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          institution_id?: string | null
          notes?: string | null
          od_axis?: string | null
          od_cylinder?: string | null
          od_iop?: string | null
          od_sphere?: string | null
          od_visual_acuity?: string | null
          os_axis?: string | null
          os_cylinder?: string | null
          os_iop?: string | null
          os_sphere?: string | null
          os_visual_acuity?: string | null
          patient_id?: string
          provider_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "eye_examinations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eye_examinations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eye_examinations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "eye_examinations_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eye_examinations_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eye_examinations_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eye_examinations_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      facility_module_charter: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          id: string
          module_key: string
          module_name: string
          status: string
          tier: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          module_key: string
          module_name: string
          status?: string
          tier: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          module_key?: string
          module_name?: string
          status?: string
          tier?: string
        }
        Relationships: []
      }
      family_members: {
        Row: {
          created_at: string | null
          id: string
          is_dependent: boolean | null
          member_profile_id: string
          primary_user_id: string
          relationship: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_dependent?: boolean | null
          member_profile_id: string
          primary_user_id: string
          relationship: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_dependent?: boolean | null
          member_profile_id?: string
          primary_user_id?: string
          relationship?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_members_member_profile_id_fkey"
            columns: ["member_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_members_member_profile_id_fkey"
            columns: ["member_profile_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_members_primary_user_id_fkey"
            columns: ["primary_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_members_primary_user_id_fkey"
            columns: ["primary_user_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      favorite_providers: {
        Row: {
          created_at: string | null
          id: string
          notes: string | null
          patient_id: string
          provider_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          notes?: string | null
          patient_id: string
          provider_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          notes?: string | null
          patient_id?: string
          provider_id?: string
        }
        Relationships: []
      }
      feature_gates: {
        Row: {
          created_at: string | null
          description: string | null
          feature_key: string
          free_limit: number | null
          id: string
          requires_plan_type: string[] | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          feature_key: string
          free_limit?: number | null
          id?: string
          requires_plan_type?: string[] | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          feature_key?: string
          free_limit?: number | null
          id?: string
          requires_plan_type?: string[] | null
        }
        Relationships: []
      }
      fhir_exchanges: {
        Row: {
          bundle: Json | null
          created_at: string
          direction: string
          error_message: string | null
          id: string
          initiated_by: string | null
          institution_id: string | null
          patient_id: string | null
          resources: string[]
          status: string
          target_system: string
          updated_at: string
        }
        Insert: {
          bundle?: Json | null
          created_at?: string
          direction: string
          error_message?: string | null
          id?: string
          initiated_by?: string | null
          institution_id?: string | null
          patient_id?: string | null
          resources?: string[]
          status?: string
          target_system: string
          updated_at?: string
        }
        Update: {
          bundle?: Json | null
          created_at?: string
          direction?: string
          error_message?: string | null
          id?: string
          initiated_by?: string | null
          institution_id?: string | null
          patient_id?: string | null
          resources?: string[]
          status?: string
          target_system?: string
          updated_at?: string
        }
        Relationships: []
      }
      financial_controls: {
        Row: {
          auto_lock_amount_discrepancies: number | null
          created_at: string | null
          enable_revenue_audit: boolean | null
          fraud_detection_enabled: boolean | null
          id: string
          institution_id: string | null
          inventory_auto_reorder_threshold: number | null
          max_daily_refund_amount: number | null
          require_approval_for_amount_above: number | null
          require_dual_authorization_above: number | null
          require_prescription_for_controlled_substances: boolean | null
          updated_at: string | null
        }
        Insert: {
          auto_lock_amount_discrepancies?: number | null
          created_at?: string | null
          enable_revenue_audit?: boolean | null
          fraud_detection_enabled?: boolean | null
          id?: string
          institution_id?: string | null
          inventory_auto_reorder_threshold?: number | null
          max_daily_refund_amount?: number | null
          require_approval_for_amount_above?: number | null
          require_dual_authorization_above?: number | null
          require_prescription_for_controlled_substances?: boolean | null
          updated_at?: string | null
        }
        Update: {
          auto_lock_amount_discrepancies?: number | null
          created_at?: string | null
          enable_revenue_audit?: boolean | null
          fraud_detection_enabled?: boolean | null
          id?: string
          institution_id?: string | null
          inventory_auto_reorder_threshold?: number | null
          max_daily_refund_amount?: number | null
          require_approval_for_amount_above?: number | null
          require_dual_authorization_above?: number | null
          require_prescription_for_controlled_substances?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "financial_controls_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_controls_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_controls_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      financial_reports: {
        Row: {
          created_at: string | null
          generated_by: string | null
          id: string
          institution_id: string
          period_end: string | null
          period_start: string | null
          report_data: Json | null
          report_date: string
          report_name: string
          report_type: string
        }
        Insert: {
          created_at?: string | null
          generated_by?: string | null
          id?: string
          institution_id: string
          period_end?: string | null
          period_start?: string | null
          report_data?: Json | null
          report_date: string
          report_name: string
          report_type: string
        }
        Update: {
          created_at?: string | null
          generated_by?: string | null
          id?: string
          institution_id?: string
          period_end?: string | null
          period_start?: string | null
          report_data?: Json | null
          report_date?: string
          report_name?: string
          report_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_reports_generated_by_fkey"
            columns: ["generated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_reports_generated_by_fkey"
            columns: ["generated_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_reports_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_reports_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_reports_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      fiscal_submissions: {
        Row: {
          accepted_at: string | null
          attempt_count: number
          created_at: string | null
          id: string
          idempotency_key: string
          institution_id: string
          invoice_id: string
          last_error: string | null
          next_retry_at: string | null
          request_payload: Json | null
          response_payload: Json | null
          status: string
          submitted_at: string | null
          updated_at: string | null
          zra_invoice_number: string | null
          zra_result_code: string | null
          zra_result_message: string | null
        }
        Insert: {
          accepted_at?: string | null
          attempt_count?: number
          created_at?: string | null
          id?: string
          idempotency_key?: string
          institution_id: string
          invoice_id: string
          last_error?: string | null
          next_retry_at?: string | null
          request_payload?: Json | null
          response_payload?: Json | null
          status?: string
          submitted_at?: string | null
          updated_at?: string | null
          zra_invoice_number?: string | null
          zra_result_code?: string | null
          zra_result_message?: string | null
        }
        Update: {
          accepted_at?: string | null
          attempt_count?: number
          created_at?: string | null
          id?: string
          idempotency_key?: string
          institution_id?: string
          invoice_id?: string
          last_error?: string | null
          next_retry_at?: string | null
          request_payload?: Json | null
          response_payload?: Json | null
          status?: string
          submitted_at?: string | null
          updated_at?: string | null
          zra_invoice_number?: string | null
          zra_result_code?: string | null
          zra_result_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fiscal_submissions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fiscal_submissions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fiscal_submissions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "fiscal_submissions_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: true
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      form_data_storage: {
        Row: {
          created_at: string | null
          form_data: Json
          form_name: string
          id: string
          is_complete: boolean | null
          last_saved_at: string | null
          status: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          form_data?: Json
          form_name: string
          id?: string
          is_complete?: boolean | null
          last_saved_at?: string | null
          status?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          form_data?: Json
          form_name?: string
          id?: string
          is_complete?: boolean | null
          last_saved_at?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      form_submissions: {
        Row: {
          form_name: string
          id: string
          notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string | null
          submission_data: Json
          submitted_at: string | null
          template_id: string | null
          user_id: string
        }
        Insert: {
          form_name: string
          id?: string
          notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          submission_data?: Json
          submitted_at?: string | null
          template_id?: string | null
          user_id: string
        }
        Update: {
          form_name?: string
          id?: string
          notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          submission_data?: Json
          submitted_at?: string | null
          template_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "form_submissions_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "form_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      form_templates: {
        Row: {
          category: string | null
          created_at: string | null
          created_by: string | null
          id: string
          is_active: boolean | null
          template_data: Json
          template_name: string
          updated_at: string | null
          version: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          template_data?: Json
          template_name: string
          updated_at?: string | null
          version?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          template_data?: Json
          template_name?: string
          updated_at?: string | null
          version?: string | null
        }
        Relationships: []
      }
      fraud_alerts: {
        Row: {
          created_at: string
          description: string
          id: string
          metadata: Json | null
          resolution: string | null
          resolved: boolean
          resolved_at: string | null
          risk_score: number
          severity: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          metadata?: Json | null
          resolution?: string | null
          resolved?: boolean
          resolved_at?: string | null
          risk_score?: number
          severity: string
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          metadata?: Json | null
          resolution?: string | null
          resolved?: boolean
          resolved_at?: string | null
          risk_score?: number
          severity?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      gender_options: {
        Row: {
          code: string
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean
          name: string
        }
        Insert: {
          code: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          code?: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      general_ledger: {
        Row: {
          account_id: string
          balance: number
          created_at: string | null
          credit_amount: number
          debit_amount: number
          description: string | null
          id: string
          institution_id: string
          journal_entry_id: string | null
          journal_entry_line_id: string | null
          transaction_date: string
        }
        Insert: {
          account_id: string
          balance?: number
          created_at?: string | null
          credit_amount?: number
          debit_amount?: number
          description?: string | null
          id?: string
          institution_id: string
          journal_entry_id?: string | null
          journal_entry_line_id?: string | null
          transaction_date: string
        }
        Update: {
          account_id?: string
          balance?: number
          created_at?: string | null
          credit_amount?: number
          debit_amount?: number
          description?: string | null
          id?: string
          institution_id?: string
          journal_entry_id?: string | null
          journal_entry_line_id?: string | null
          transaction_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "general_ledger_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "general_ledger_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "general_ledger_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "general_ledger_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "general_ledger_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "general_ledger_journal_entry_line_id_fkey"
            columns: ["journal_entry_line_id"]
            isOneToOne: false
            referencedRelation: "journal_entry_lines"
            referencedColumns: ["id"]
          },
        ]
      }
      general_ledger_entries: {
        Row: {
          account_code: string
          account_name: string
          cost_center: string | null
          created_at: string | null
          created_by: string | null
          credit_amount: number
          currency: string
          debit_amount: number
          description: string
          entry_date: string
          entry_number: string
          entry_type: string
          fiscal_period: number
          fiscal_year: number
          id: string
          institution_id: string
          is_posted: boolean
          posted_at: string | null
          reference_number: string | null
          updated_at: string | null
        }
        Insert: {
          account_code: string
          account_name: string
          cost_center?: string | null
          created_at?: string | null
          created_by?: string | null
          credit_amount?: number
          currency?: string
          debit_amount?: number
          description: string
          entry_date: string
          entry_number: string
          entry_type: string
          fiscal_period: number
          fiscal_year: number
          id?: string
          institution_id: string
          is_posted?: boolean
          posted_at?: string | null
          reference_number?: string | null
          updated_at?: string | null
        }
        Update: {
          account_code?: string
          account_name?: string
          cost_center?: string | null
          created_at?: string | null
          created_by?: string | null
          credit_amount?: number
          currency?: string
          debit_amount?: number
          description?: string
          entry_date?: string
          entry_number?: string
          entry_type?: string
          fiscal_period?: number
          fiscal_year?: number
          id?: string
          institution_id?: string
          is_posted?: boolean
          posted_at?: string | null
          reference_number?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "general_ledger_entries_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "general_ledger_entries_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "general_ledger_entries_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      health_articles: {
        Row: {
          author_id: string | null
          category: string
          content: string
          id: string
          published_at: string | null
          tags: string[] | null
          title: string
          updated_at: string | null
        }
        Insert: {
          author_id?: string | null
          category: string
          content: string
          id?: string
          published_at?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
        }
        Update: {
          author_id?: string | null
          category?: string
          content?: string
          id?: string
          published_at?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "health_articles_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "health_articles_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      health_camps: {
        Row: {
          camp_date: string
          camp_type: string
          created_at: string
          created_by: string | null
          id: string
          institution_id: string
          location: string
          name: string
          notes: string | null
          status: string
          target_population: number | null
          updated_at: string
        }
        Insert: {
          camp_date: string
          camp_type?: string
          created_at?: string
          created_by?: string | null
          id?: string
          institution_id: string
          location: string
          name: string
          notes?: string | null
          status?: string
          target_population?: number | null
          updated_at?: string
        }
        Update: {
          camp_date?: string
          camp_type?: string
          created_at?: string
          created_by?: string | null
          id?: string
          institution_id?: string
          location?: string
          name?: string
          notes?: string | null
          status?: string
          target_population?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "health_camps_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "health_camps_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "health_camps_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      health_data_transfers: {
        Row: {
          consent_given: boolean
          consent_recorded_at: string | null
          created_at: string
          from_institution_id: string | null
          id: string
          notes: string | null
          patient_id: string
          resource_count: number
          status: string
          to_institution_id: string
          transfer_type: string
          transferred_by: string
        }
        Insert: {
          consent_given?: boolean
          consent_recorded_at?: string | null
          created_at?: string
          from_institution_id?: string | null
          id?: string
          notes?: string | null
          patient_id: string
          resource_count?: number
          status?: string
          to_institution_id: string
          transfer_type?: string
          transferred_by: string
        }
        Update: {
          consent_given?: boolean
          consent_recorded_at?: string | null
          created_at?: string
          from_institution_id?: string | null
          id?: string
          notes?: string | null
          patient_id?: string
          resource_count?: number
          status?: string
          to_institution_id?: string
          transfer_type?: string
          transferred_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "health_data_transfers_from_institution_id_fkey"
            columns: ["from_institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "health_data_transfers_from_institution_id_fkey"
            columns: ["from_institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "health_data_transfers_from_institution_id_fkey"
            columns: ["from_institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "health_data_transfers_to_institution_id_fkey"
            columns: ["to_institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "health_data_transfers_to_institution_id_fkey"
            columns: ["to_institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "health_data_transfers_to_institution_id_fkey"
            columns: ["to_institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      health_personnel_applications: {
        Row: {
          created_at: string | null
          documents_url: string[] | null
          experience_level: Database["public"]["Enums"]["experience_level"]
          id: string
          license_number: string
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          specialty: string
          status: string
          updated_at: string | null
          user_id: string | null
          years_of_experience: number
        }
        Insert: {
          created_at?: string | null
          documents_url?: string[] | null
          experience_level?: Database["public"]["Enums"]["experience_level"]
          id?: string
          license_number: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          specialty: string
          status?: string
          updated_at?: string | null
          user_id?: string | null
          years_of_experience: number
        }
        Update: {
          created_at?: string | null
          documents_url?: string[] | null
          experience_level?: Database["public"]["Enums"]["experience_level"]
          id?: string
          license_number?: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          specialty?: string
          status?: string
          updated_at?: string | null
          user_id?: string | null
          years_of_experience?: number
        }
        Relationships: [
          {
            foreignKeyName: "health_personnel_applications_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "health_personnel_applications_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "health_personnel_applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "health_personnel_applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      health_reminders: {
        Row: {
          created_at: string
          custom_schedule: Json | null
          description: string | null
          frequency: string
          id: string
          is_active: boolean
          last_triggered: string | null
          metadata: Json | null
          next_trigger: string
          priority: string
          scheduled_time: string
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          custom_schedule?: Json | null
          description?: string | null
          frequency: string
          id?: string
          is_active?: boolean
          last_triggered?: string | null
          metadata?: Json | null
          next_trigger: string
          priority?: string
          scheduled_time: string
          title: string
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          custom_schedule?: Json | null
          description?: string | null
          frequency?: string
          id?: string
          is_active?: boolean
          last_triggered?: string | null
          metadata?: Json | null
          next_trigger?: string
          priority?: string
          scheduled_time?: string
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      healthcare_institutions: {
        Row: {
          accepted_insurance_providers: string[] | null
          accreditation_body: string | null
          accreditation_expiry_date: string | null
          accreditation_number: string | null
          address: string | null
          admin_id: string | null
          ambulance_services: boolean | null
          bank_account_name: string | null
          bank_account_number: string | null
          bank_name: string | null
          business_registration_number: string | null
          city: string | null
          country: string | null
          country_code: string
          created_at: string | null
          currency: string | null
          email: string | null
          emergency_services: boolean | null
          equipment_available: string[] | null
          id: string
          is_24_7: boolean | null
          is_suspended: boolean
          is_verified: boolean | null
          languages_spoken: string[] | null
          latitude: number | null
          license_number: string | null
          list_in_marketplace: boolean | null
          longitude: number | null
          name: string
          number_of_beds: number | null
          number_of_staff: number | null
          operating_hours: Json | null
          operational_since: string | null
          payment_mode: string
          phone: string | null
          postal_code: string | null
          services_offered: string[] | null
          specialties: string[] | null
          state: string | null
          status: string | null
          suspended_at: string | null
          suspension_reason: string | null
          swift_code: string | null
          tax_id: string | null
          type: Database["public"]["Enums"]["healthcare_provider_type"]
          type_code: string | null
          updated_at: string | null
          verified: boolean | null
          website: string | null
        }
        Insert: {
          accepted_insurance_providers?: string[] | null
          accreditation_body?: string | null
          accreditation_expiry_date?: string | null
          accreditation_number?: string | null
          address?: string | null
          admin_id?: string | null
          ambulance_services?: boolean | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          business_registration_number?: string | null
          city?: string | null
          country?: string | null
          country_code?: string
          created_at?: string | null
          currency?: string | null
          email?: string | null
          emergency_services?: boolean | null
          equipment_available?: string[] | null
          id?: string
          is_24_7?: boolean | null
          is_suspended?: boolean
          is_verified?: boolean | null
          languages_spoken?: string[] | null
          latitude?: number | null
          license_number?: string | null
          list_in_marketplace?: boolean | null
          longitude?: number | null
          name: string
          number_of_beds?: number | null
          number_of_staff?: number | null
          operating_hours?: Json | null
          operational_since?: string | null
          payment_mode?: string
          phone?: string | null
          postal_code?: string | null
          services_offered?: string[] | null
          specialties?: string[] | null
          state?: string | null
          status?: string | null
          suspended_at?: string | null
          suspension_reason?: string | null
          swift_code?: string | null
          tax_id?: string | null
          type: Database["public"]["Enums"]["healthcare_provider_type"]
          type_code?: string | null
          updated_at?: string | null
          verified?: boolean | null
          website?: string | null
        }
        Update: {
          accepted_insurance_providers?: string[] | null
          accreditation_body?: string | null
          accreditation_expiry_date?: string | null
          accreditation_number?: string | null
          address?: string | null
          admin_id?: string | null
          ambulance_services?: boolean | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          business_registration_number?: string | null
          city?: string | null
          country?: string | null
          country_code?: string
          created_at?: string | null
          currency?: string | null
          email?: string | null
          emergency_services?: boolean | null
          equipment_available?: string[] | null
          id?: string
          is_24_7?: boolean | null
          is_suspended?: boolean
          is_verified?: boolean | null
          languages_spoken?: string[] | null
          latitude?: number | null
          license_number?: string | null
          list_in_marketplace?: boolean | null
          longitude?: number | null
          name?: string
          number_of_beds?: number | null
          number_of_staff?: number | null
          operating_hours?: Json | null
          operational_since?: string | null
          payment_mode?: string
          phone?: string | null
          postal_code?: string | null
          services_offered?: string[] | null
          specialties?: string[] | null
          state?: string | null
          status?: string | null
          suspended_at?: string | null
          suspension_reason?: string | null
          swift_code?: string | null
          tax_id?: string | null
          type?: Database["public"]["Enums"]["healthcare_provider_type"]
          type_code?: string | null
          updated_at?: string | null
          verified?: boolean | null
          website?: string | null
        }
        Relationships: []
      }
      healthcare_services: {
        Row: {
          category: string
          created_at: string | null
          description: string | null
          duration: number | null
          id: string
          is_available: boolean | null
          name: string
          price: number
          provider_id: string
          updated_at: string | null
        }
        Insert: {
          category: string
          created_at?: string | null
          description?: string | null
          duration?: number | null
          id?: string
          is_available?: boolean | null
          name: string
          price: number
          provider_id: string
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string | null
          duration?: number | null
          id?: string
          is_available?: boolean | null
          name?: string
          price?: number
          provider_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "healthcare_services_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "healthcare_services_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_admissions: {
        Row: {
          admission_date: string
          admission_number: string
          admission_type: string
          admitting_doctor_id: string
          bed_id: string | null
          created_at: string | null
          department_id: string
          diagnosis: string | null
          discharge_date: string | null
          discharge_summary: string | null
          hospital_id: string
          id: string
          patient_id: string
          status: string | null
          treatment_plan: string | null
          updated_at: string | null
        }
        Insert: {
          admission_date?: string
          admission_number: string
          admission_type: string
          admitting_doctor_id: string
          bed_id?: string | null
          created_at?: string | null
          department_id: string
          diagnosis?: string | null
          discharge_date?: string | null
          discharge_summary?: string | null
          hospital_id: string
          id?: string
          patient_id: string
          status?: string | null
          treatment_plan?: string | null
          updated_at?: string | null
        }
        Update: {
          admission_date?: string
          admission_number?: string
          admission_type?: string
          admitting_doctor_id?: string
          bed_id?: string | null
          created_at?: string | null
          department_id?: string
          diagnosis?: string | null
          discharge_date?: string | null
          discharge_summary?: string | null
          hospital_id?: string
          id?: string
          patient_id?: string
          status?: string | null
          treatment_plan?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_admissions_admitting_doctor_id_fkey"
            columns: ["admitting_doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_admissions_admitting_doctor_id_fkey"
            columns: ["admitting_doctor_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_admissions_bed_id_fkey"
            columns: ["bed_id"]
            isOneToOne: false
            referencedRelation: "hospital_beds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_admissions_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_admissions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_admissions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_admissions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "hospital_admissions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_admissions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_beds: {
        Row: {
          bed_number: string
          bed_type: string
          created_at: string | null
          current_patient_id: string | null
          department_id: string
          floor_number: number | null
          hospital_id: string
          id: string
          room_number: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          bed_number: string
          bed_type: string
          created_at?: string | null
          current_patient_id?: string | null
          department_id: string
          floor_number?: number | null
          hospital_id: string
          id?: string
          room_number?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          bed_number?: string
          bed_type?: string
          created_at?: string | null
          current_patient_id?: string | null
          department_id?: string
          floor_number?: number | null
          hospital_id?: string
          id?: string
          room_number?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_beds_current_patient_id_fkey"
            columns: ["current_patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_beds_current_patient_id_fkey"
            columns: ["current_patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_beds_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_beds_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_beds_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_beds_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      hospital_billing: {
        Row: {
          admission_id: string | null
          balance: number | null
          created_at: string | null
          discount: number | null
          due_date: string | null
          hospital_id: string
          id: string
          institution_id: string | null
          insurance_claim_id: string | null
          insurance_policy_number: string | null
          insurance_provider: string | null
          insurer_portion: number
          invoice_number: string
          items: Json
          notes: string | null
          paid_amount: number | null
          patient_id: string
          patient_portion: number
          payment_status: string | null
          subtotal: number
          tax: number | null
          total_amount: number
          updated_at: string | null
        }
        Insert: {
          admission_id?: string | null
          balance?: number | null
          created_at?: string | null
          discount?: number | null
          due_date?: string | null
          hospital_id: string
          id?: string
          institution_id?: string | null
          insurance_claim_id?: string | null
          insurance_policy_number?: string | null
          insurance_provider?: string | null
          insurer_portion?: number
          invoice_number: string
          items: Json
          notes?: string | null
          paid_amount?: number | null
          patient_id: string
          patient_portion?: number
          payment_status?: string | null
          subtotal: number
          tax?: number | null
          total_amount: number
          updated_at?: string | null
        }
        Update: {
          admission_id?: string | null
          balance?: number | null
          created_at?: string | null
          discount?: number | null
          due_date?: string | null
          hospital_id?: string
          id?: string
          institution_id?: string | null
          insurance_claim_id?: string | null
          insurance_policy_number?: string | null
          insurance_provider?: string | null
          insurer_portion?: number
          invoice_number?: string
          items?: Json
          notes?: string | null
          paid_amount?: number | null
          patient_id?: string
          patient_portion?: number
          payment_status?: string | null
          subtotal?: number
          tax?: number | null
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_billing_admission_id_fkey"
            columns: ["admission_id"]
            isOneToOne: false
            referencedRelation: "hospital_admissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_billing_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_billing_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_billing_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "hospital_billing_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_billing_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_billing_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "hospital_billing_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_billing_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_billing_items: {
        Row: {
          billing_id: string
          created_at: string | null
          description: string | null
          id: string
          item_name: string
          item_type: string
          quantity: number
          total_price: number
          unit_price: number
        }
        Insert: {
          billing_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          item_name: string
          item_type: string
          quantity?: number
          total_price: number
          unit_price: number
        }
        Update: {
          billing_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          item_name?: string
          item_type?: string
          quantity?: number
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "hospital_billing_items_billing_id_fkey"
            columns: ["billing_id"]
            isOneToOne: false
            referencedRelation: "hospital_billing"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_departments: {
        Row: {
          bed_capacity: number
          code: string
          created_at: string | null
          description: string | null
          head_id: string | null
          hospital_id: string
          id: string
          is_active: boolean | null
          name: string
          updated_at: string | null
        }
        Insert: {
          bed_capacity?: number
          code: string
          created_at?: string | null
          description?: string | null
          head_id?: string | null
          hospital_id: string
          id?: string
          is_active?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          bed_capacity?: number
          code?: string
          created_at?: string | null
          description?: string | null
          head_id?: string | null
          hospital_id?: string
          id?: string
          is_active?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_departments_head_id_fkey"
            columns: ["head_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_departments_head_id_fkey"
            columns: ["head_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_departments_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_departments_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_departments_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      hospital_inventory: {
        Row: {
          barcode: string | null
          category: string
          created_at: string | null
          expiry_date: string | null
          id: string
          institution_id: string
          is_active: boolean | null
          item_name: string
          last_restocked_at: string | null
          location: string | null
          quantity_available: number
          reorder_level: number
          sku: string | null
          subcategory: string | null
          supplier: string | null
          unit: string
          unit_cost: number | null
          updated_at: string | null
        }
        Insert: {
          barcode?: string | null
          category?: string
          created_at?: string | null
          expiry_date?: string | null
          id?: string
          institution_id: string
          is_active?: boolean | null
          item_name: string
          last_restocked_at?: string | null
          location?: string | null
          quantity_available?: number
          reorder_level?: number
          sku?: string | null
          subcategory?: string | null
          supplier?: string | null
          unit?: string
          unit_cost?: number | null
          updated_at?: string | null
        }
        Update: {
          barcode?: string | null
          category?: string
          created_at?: string | null
          expiry_date?: string | null
          id?: string
          institution_id?: string
          is_active?: boolean | null
          item_name?: string
          last_restocked_at?: string | null
          location?: string | null
          quantity_available?: number
          reorder_level?: number
          sku?: string | null
          subcategory?: string | null
          supplier?: string | null
          unit?: string
          unit_cost?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_inventory_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_inventory_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_inventory_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      hospital_invoices: {
        Row: {
          amount: number
          created_at: string
          due_date: string | null
          hospital_id: string | null
          id: string
          invoice_number: string
          patient_id: string | null
          status: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          due_date?: string | null
          hospital_id?: string | null
          id?: string
          invoice_number: string
          patient_id?: string | null
          status?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          due_date?: string | null
          hospital_id?: string | null
          id?: string
          invoice_number?: string
          patient_id?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_invoices_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_invoices_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_invoices_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      hospital_notifications: {
        Row: {
          category: string
          created_at: string | null
          hospital_id: string
          id: string
          is_read: boolean | null
          message: string
          metadata: Json | null
          read_at: string | null
          recipient_id: string | null
          severity: string | null
          title: string
        }
        Insert: {
          category: string
          created_at?: string | null
          hospital_id: string
          id?: string
          is_read?: boolean | null
          message: string
          metadata?: Json | null
          read_at?: string | null
          recipient_id?: string | null
          severity?: string | null
          title: string
        }
        Update: {
          category?: string
          created_at?: string | null
          hospital_id?: string
          id?: string
          is_read?: boolean | null
          message?: string
          metadata?: Json | null
          read_at?: string | null
          recipient_id?: string | null
          severity?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_notifications_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_notifications_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_notifications_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      icu_beds: {
        Row: {
          admitted_at: string | null
          bed_number: string
          created_at: string
          id: string
          institution_id: string
          patient_id: string | null
          status: string
          ward_name: string
        }
        Insert: {
          admitted_at?: string | null
          bed_number: string
          created_at?: string
          id?: string
          institution_id: string
          patient_id?: string | null
          status?: string
          ward_name?: string
        }
        Update: {
          admitted_at?: string | null
          bed_number?: string
          created_at?: string
          id?: string
          institution_id?: string
          patient_id?: string | null
          status?: string
          ward_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "icu_beds_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "icu_beds_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "icu_beds_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "icu_beds_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "icu_beds_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      icu_observations: {
        Row: {
          bed_id: string
          bp_diastolic: number | null
          bp_systolic: number | null
          created_at: string
          gcs_score: number | null
          heart_rate: number | null
          id: string
          notes: string | null
          patient_id: string
          recorded_at: string
          recorded_by: string | null
          spo2: number | null
          temperature: number | null
        }
        Insert: {
          bed_id: string
          bp_diastolic?: number | null
          bp_systolic?: number | null
          created_at?: string
          gcs_score?: number | null
          heart_rate?: number | null
          id?: string
          notes?: string | null
          patient_id: string
          recorded_at?: string
          recorded_by?: string | null
          spo2?: number | null
          temperature?: number | null
        }
        Update: {
          bed_id?: string
          bp_diastolic?: number | null
          bp_systolic?: number | null
          created_at?: string
          gcs_score?: number | null
          heart_rate?: number | null
          id?: string
          notes?: string | null
          patient_id?: string
          recorded_at?: string
          recorded_by?: string | null
          spo2?: number | null
          temperature?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "icu_observations_bed_id_fkey"
            columns: ["bed_id"]
            isOneToOne: false
            referencedRelation: "icu_beds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "icu_observations_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "icu_observations_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "icu_observations_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "icu_observations_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      imaging_orders: {
        Row: {
          body_part: string
          clinical_indication: string | null
          created_at: string
          id: string
          institution_id: string
          modality: string
          order_number: string | null
          ordered_at: string
          ordered_by: string | null
          patient_id: string
          priority: string
          status: string
        }
        Insert: {
          body_part: string
          clinical_indication?: string | null
          created_at?: string
          id?: string
          institution_id: string
          modality: string
          order_number?: string | null
          ordered_at?: string
          ordered_by?: string | null
          patient_id: string
          priority?: string
          status?: string
        }
        Update: {
          body_part?: string
          clinical_indication?: string | null
          created_at?: string
          id?: string
          institution_id?: string
          modality?: string
          order_number?: string | null
          ordered_at?: string
          ordered_by?: string | null
          patient_id?: string
          priority?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "imaging_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imaging_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imaging_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "imaging_orders_ordered_by_fkey"
            columns: ["ordered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imaging_orders_ordered_by_fkey"
            columns: ["ordered_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imaging_orders_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imaging_orders_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      imaging_results: {
        Row: {
          created_at: string
          findings: string | null
          id: string
          image_url: string | null
          impression: string | null
          order_id: string
          patient_id: string
          radiologist_id: string | null
          reported_at: string
          status: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          created_at?: string
          findings?: string | null
          id?: string
          image_url?: string | null
          impression?: string | null
          order_id: string
          patient_id: string
          radiologist_id?: string | null
          reported_at?: string
          status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string
          findings?: string | null
          id?: string
          image_url?: string | null
          impression?: string | null
          order_id?: string
          patient_id?: string
          radiologist_id?: string | null
          reported_at?: string
          status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "imaging_results_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "imaging_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imaging_results_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imaging_results_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imaging_results_radiologist_id_fkey"
            columns: ["radiologist_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imaging_results_radiologist_id_fkey"
            columns: ["radiologist_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imaging_results_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imaging_results_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      immunizations: {
        Row: {
          administered_by: string | null
          administered_date: string | null
          batch_number: string | null
          created_at: string
          dose_number: number
          id: string
          institution_id: string
          patient_id: string
          scheduled_date: string
          vaccine_name: string
        }
        Insert: {
          administered_by?: string | null
          administered_date?: string | null
          batch_number?: string | null
          created_at?: string
          dose_number?: number
          id?: string
          institution_id: string
          patient_id: string
          scheduled_date: string
          vaccine_name: string
        }
        Update: {
          administered_by?: string | null
          administered_date?: string | null
          batch_number?: string | null
          created_at?: string
          dose_number?: number
          id?: string
          institution_id?: string
          patient_id?: string
          scheduled_date?: string
          vaccine_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "immunizations_administered_by_fkey"
            columns: ["administered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "immunizations_administered_by_fkey"
            columns: ["administered_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "immunizations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "immunizations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "immunizations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "immunizations_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "immunizations_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      indent_items: {
        Row: {
          id: string
          indent_id: string
          item_name: string
          notes: string | null
          quantity_approved: number
          quantity_issued: number
          quantity_requested: number
          unit: string
        }
        Insert: {
          id?: string
          indent_id: string
          item_name: string
          notes?: string | null
          quantity_approved?: number
          quantity_issued?: number
          quantity_requested: number
          unit?: string
        }
        Update: {
          id?: string
          indent_id?: string
          item_name?: string
          notes?: string | null
          quantity_approved?: number
          quantity_issued?: number
          quantity_requested?: number
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "indent_items_indent_id_fkey"
            columns: ["indent_id"]
            isOneToOne: false
            referencedRelation: "indents"
            referencedColumns: ["id"]
          },
        ]
      }
      indents: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          department: string
          id: string
          indent_number: string
          institution_id: string
          notes: string | null
          priority: string
          rejection_reason: string | null
          requested_by: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          department: string
          id?: string
          indent_number: string
          institution_id: string
          notes?: string | null
          priority?: string
          rejection_reason?: string | null
          requested_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          department?: string
          id?: string
          indent_number?: string
          institution_id?: string
          notes?: string | null
          priority?: string
          rejection_reason?: string | null
          requested_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "indents_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indents_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indents_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      infection_records: {
        Row: {
          admission_id: string | null
          closed_at: string | null
          created_at: string | null
          detection_date: string
          follow_up_notes: string | null
          hospital_id: string
          id: string
          infection_site: string | null
          infection_type: string
          organism: string | null
          outcome: string | null
          patient_id: string
          preventive_measures: string[] | null
          prophylactic_drugs: string[] | null
          reported_by: string | null
          risk_factors: string[] | null
          source: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          admission_id?: string | null
          closed_at?: string | null
          created_at?: string | null
          detection_date?: string
          follow_up_notes?: string | null
          hospital_id: string
          id?: string
          infection_site?: string | null
          infection_type: string
          organism?: string | null
          outcome?: string | null
          patient_id: string
          preventive_measures?: string[] | null
          prophylactic_drugs?: string[] | null
          reported_by?: string | null
          risk_factors?: string[] | null
          source?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          admission_id?: string | null
          closed_at?: string | null
          created_at?: string | null
          detection_date?: string
          follow_up_notes?: string | null
          hospital_id?: string
          id?: string
          infection_site?: string | null
          infection_type?: string
          organism?: string | null
          outcome?: string | null
          patient_id?: string
          preventive_measures?: string[] | null
          prophylactic_drugs?: string[] | null
          reported_by?: string | null
          risk_factors?: string[] | null
          source?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "infection_records_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "infection_records_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "infection_records_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      institution_applications: {
        Row: {
          applicant_id: string | null
          created_at: string
          documents_complete: boolean | null
          id: string
          institution_name: string
          institution_type: string
          payment_complete: boolean | null
          reviewed_at: string | null
          reviewer_notes: string | null
          status: string | null
          submitted_at: string
          updated_at: string
          verification_complete: boolean | null
        }
        Insert: {
          applicant_id?: string | null
          created_at?: string
          documents_complete?: boolean | null
          id?: string
          institution_name: string
          institution_type: string
          payment_complete?: boolean | null
          reviewed_at?: string | null
          reviewer_notes?: string | null
          status?: string | null
          submitted_at?: string
          updated_at?: string
          verification_complete?: boolean | null
        }
        Update: {
          applicant_id?: string | null
          created_at?: string
          documents_complete?: boolean | null
          id?: string
          institution_name?: string
          institution_type?: string
          payment_complete?: boolean | null
          reviewed_at?: string | null
          reviewer_notes?: string | null
          status?: string | null
          submitted_at?: string
          updated_at?: string
          verification_complete?: boolean | null
        }
        Relationships: []
      }
      institution_branches: {
        Row: {
          branch_institution_id: string
          created_at: string | null
          id: string
          is_active: boolean | null
          parent_institution_id: string
          relationship_type: string | null
        }
        Insert: {
          branch_institution_id: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          parent_institution_id: string
          relationship_type?: string | null
        }
        Update: {
          branch_institution_id?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          parent_institution_id?: string
          relationship_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_branches_branch_institution_id_fkey"
            columns: ["branch_institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_branches_branch_institution_id_fkey"
            columns: ["branch_institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_branches_branch_institution_id_fkey"
            columns: ["branch_institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "institution_branches_parent_institution_id_fkey"
            columns: ["parent_institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_branches_parent_institution_id_fkey"
            columns: ["parent_institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_branches_parent_institution_id_fkey"
            columns: ["parent_institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      institution_clinical_templates: {
        Row: {
          created_at: string | null
          id: string
          institution_id: string | null
          institution_type: string
          is_active: boolean | null
          is_default: boolean | null
          optional_fields: Json | null
          required_fields: Json | null
          template_name: string
          template_structure: Json
          template_type: string
          updated_at: string | null
          validation_rules: Json | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          institution_id?: string | null
          institution_type: string
          is_active?: boolean | null
          is_default?: boolean | null
          optional_fields?: Json | null
          required_fields?: Json | null
          template_name: string
          template_structure: Json
          template_type: string
          updated_at?: string | null
          validation_rules?: Json | null
        }
        Update: {
          created_at?: string | null
          id?: string
          institution_id?: string | null
          institution_type?: string
          is_active?: boolean | null
          is_default?: boolean | null
          optional_fields?: Json | null
          required_fields?: Json | null
          template_name?: string
          template_structure?: Json
          template_type?: string
          updated_at?: string | null
          validation_rules?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_clinical_templates_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_clinical_templates_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_clinical_templates_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      institution_devices: {
        Row: {
          battery_level: number | null
          bed_id: string | null
          calibration_date: string | null
          connection_config: Json | null
          connection_protocol: string | null
          created_at: string
          department_id: string | null
          device_name: string
          device_type: string
          firmware_version: string | null
          id: string
          institution_id: string
          ip_address: string | null
          is_active: boolean
          last_heartbeat: string | null
          location_description: string | null
          manufacturer: string | null
          model_number: string | null
          next_calibration_date: string | null
          registered_by: string | null
          serial_number: string | null
          status: string
          updated_at: string
        }
        Insert: {
          battery_level?: number | null
          bed_id?: string | null
          calibration_date?: string | null
          connection_config?: Json | null
          connection_protocol?: string | null
          created_at?: string
          department_id?: string | null
          device_name: string
          device_type: string
          firmware_version?: string | null
          id?: string
          institution_id: string
          ip_address?: string | null
          is_active?: boolean
          last_heartbeat?: string | null
          location_description?: string | null
          manufacturer?: string | null
          model_number?: string | null
          next_calibration_date?: string | null
          registered_by?: string | null
          serial_number?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          battery_level?: number | null
          bed_id?: string | null
          calibration_date?: string | null
          connection_config?: Json | null
          connection_protocol?: string | null
          created_at?: string
          department_id?: string | null
          device_name?: string
          device_type?: string
          firmware_version?: string | null
          id?: string
          institution_id?: string
          ip_address?: string | null
          is_active?: boolean
          last_heartbeat?: string | null
          location_description?: string | null
          manufacturer?: string | null
          model_number?: string | null
          next_calibration_date?: string | null
          registered_by?: string | null
          serial_number?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_devices_bed_id_fkey"
            columns: ["bed_id"]
            isOneToOne: false
            referencedRelation: "hospital_beds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_devices_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_devices_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_devices_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_devices_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      institution_locations: {
        Row: {
          created_at: string | null
          id: string
          institution_id: string | null
          is_primary: boolean | null
          latitude: number
          longitude: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          institution_id?: string | null
          is_primary?: boolean | null
          latitude: number
          longitude: number
        }
        Update: {
          created_at?: string | null
          id?: string
          institution_id?: string | null
          is_primary?: boolean | null
          latitude?: number
          longitude?: number
        }
        Relationships: [
          {
            foreignKeyName: "institution_locations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_locations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_locations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      institution_module_entitlements: {
        Row: {
          created_at: string
          expires_at: string | null
          granted_at: string
          granted_by: string | null
          id: string
          institution_id: string
          is_enabled: boolean
          module_key: string
          module_name: string
          note: string | null
        }
        Insert: {
          created_at?: string
          expires_at?: string | null
          granted_at?: string
          granted_by?: string | null
          id?: string
          institution_id: string
          is_enabled?: boolean
          module_key: string
          module_name?: string
          note?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          granted_at?: string
          granted_by?: string | null
          id?: string
          institution_id?: string
          is_enabled?: boolean
          module_key?: string
          module_name?: string
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_module_entitlements_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_module_entitlements_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_module_entitlements_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      institution_module_pricing: {
        Row: {
          currency: string
          is_billable: boolean
          module_key: string
          module_name: string
          price_monthly: number | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          currency?: string
          is_billable?: boolean
          module_key: string
          module_name?: string
          price_monthly?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          currency?: string
          is_billable?: boolean
          module_key?: string
          module_name?: string
          price_monthly?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      institution_network_members: {
        Row: {
          billing_code: string | null
          commission_rate: number | null
          created_at: string | null
          id: string
          institution_id: string
          is_active: boolean | null
          joined_at: string | null
          member_type: string
          network_id: string
        }
        Insert: {
          billing_code?: string | null
          commission_rate?: number | null
          created_at?: string | null
          id?: string
          institution_id: string
          is_active?: boolean | null
          joined_at?: string | null
          member_type: string
          network_id: string
        }
        Update: {
          billing_code?: string | null
          commission_rate?: number | null
          created_at?: string | null
          id?: string
          institution_id?: string
          is_active?: boolean | null
          joined_at?: string | null
          member_type?: string
          network_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_network_members_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_network_members_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_network_members_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "institution_network_members_network_id_fkey"
            columns: ["network_id"]
            isOneToOne: false
            referencedRelation: "institution_networks"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_networks: {
        Row: {
          centralized_inventory: boolean | null
          centralized_pricing: boolean | null
          created_at: string | null
          cross_billing_enabled: boolean | null
          headquarters_id: string | null
          id: string
          network_name: string
          network_type: string
          shared_services: Json | null
          updated_at: string | null
        }
        Insert: {
          centralized_inventory?: boolean | null
          centralized_pricing?: boolean | null
          created_at?: string | null
          cross_billing_enabled?: boolean | null
          headquarters_id?: string | null
          id?: string
          network_name: string
          network_type: string
          shared_services?: Json | null
          updated_at?: string | null
        }
        Update: {
          centralized_inventory?: boolean | null
          centralized_pricing?: boolean | null
          created_at?: string | null
          cross_billing_enabled?: boolean | null
          headquarters_id?: string | null
          id?: string
          network_name?: string
          network_type?: string
          shared_services?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_networks_headquarters_id_fkey"
            columns: ["headquarters_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_networks_headquarters_id_fkey"
            columns: ["headquarters_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_networks_headquarters_id_fkey"
            columns: ["headquarters_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      institution_patient_registry: {
        Row: {
          address: string | null
          allergies: string | null
          blood_type: string | null
          chronic_conditions: string | null
          created_at: string | null
          date_of_birth: string | null
          email: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          first_name: string
          gender: string | null
          id: string
          institution_id: string
          last_name: string
          linked_patient_id: string | null
          phone: string | null
          registered_by: string | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          allergies?: string | null
          blood_type?: string | null
          chronic_conditions?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          email?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          first_name: string
          gender?: string | null
          id?: string
          institution_id: string
          last_name: string
          linked_patient_id?: string | null
          phone?: string | null
          registered_by?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          allergies?: string | null
          blood_type?: string | null
          chronic_conditions?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          email?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          first_name?: string
          gender?: string | null
          id?: string
          institution_id?: string
          last_name?: string
          linked_patient_id?: string | null
          phone?: string | null
          registered_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_patient_registry_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_patient_registry_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_patient_registry_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "institution_patient_registry_linked_patient_id_fkey"
            columns: ["linked_patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_patient_registry_linked_patient_id_fkey"
            columns: ["linked_patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_patients: {
        Row: {
          added_by: string | null
          created_at: string
          first_seen_at: string
          institution_id: string
          last_seen_at: string
          patient_id: string
          source: string
          status: string
          updated_at: string
        }
        Insert: {
          added_by?: string | null
          created_at?: string
          first_seen_at?: string
          institution_id: string
          last_seen_at?: string
          patient_id: string
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          added_by?: string | null
          created_at?: string
          first_seen_at?: string
          institution_id?: string
          last_seen_at?: string
          patient_id?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_patients_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_patients_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_patients_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "institution_patients_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_patients_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_personnel: {
        Row: {
          created_at: string
          department: string | null
          id: string
          institution_id: string | null
          joined_at: string
          role: string | null
          salary_monthly: number
          status: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          department?: string | null
          id?: string
          institution_id?: string | null
          joined_at?: string
          role?: string | null
          salary_monthly?: number
          status?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          department?: string | null
          id?: string
          institution_id?: string | null
          joined_at?: string
          role?: string | null
          salary_monthly?: number
          status?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_personnel_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_personnel_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_personnel_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      institution_procedure_pricing: {
        Row: {
          created_at: string | null
          currency: string | null
          effective_from: string
          effective_to: string | null
          id: string
          institution_id: string
          is_active: boolean | null
          price: number
          procedure_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          currency?: string | null
          effective_from?: string
          effective_to?: string | null
          id?: string
          institution_id: string
          is_active?: boolean | null
          price: number
          procedure_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          currency?: string | null
          effective_from?: string
          effective_to?: string | null
          id?: string
          institution_id?: string
          is_active?: boolean | null
          price?: number
          procedure_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_procedure_pricing_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_procedure_pricing_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_procedure_pricing_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "institution_procedure_pricing_procedure_id_fkey"
            columns: ["procedure_id"]
            isOneToOne: false
            referencedRelation: "clinical_procedures"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_reminder_settings: {
        Row: {
          appointment_template: string | null
          created_at: string | null
          id: string
          institution_id: string
          lab_result_template: string | null
          refill_template: string | null
          sms_enabled: boolean | null
          sms_sender_id: string | null
          updated_at: string | null
          whatsapp_enabled: boolean | null
        }
        Insert: {
          appointment_template?: string | null
          created_at?: string | null
          id?: string
          institution_id: string
          lab_result_template?: string | null
          refill_template?: string | null
          sms_enabled?: boolean | null
          sms_sender_id?: string | null
          updated_at?: string | null
          whatsapp_enabled?: boolean | null
        }
        Update: {
          appointment_template?: string | null
          created_at?: string | null
          id?: string
          institution_id?: string
          lab_result_template?: string | null
          refill_template?: string | null
          sms_enabled?: boolean | null
          sms_sender_id?: string | null
          updated_at?: string | null
          whatsapp_enabled?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_reminder_settings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_reminder_settings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_reminder_settings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      institution_services: {
        Row: {
          created_at: string | null
          description: string | null
          duration: number | null
          id: string
          institution_id: string | null
          is_available: boolean | null
          name: string
          price: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          duration?: number | null
          id?: string
          institution_id?: string | null
          is_available?: boolean | null
          name: string
          price?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          duration?: number | null
          id?: string
          institution_id?: string | null
          is_available?: boolean | null
          name?: string
          price?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_services_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_services_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_services_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      institution_smart_invoice_settings: {
        Row: {
          authorized_contact_email: string | null
          authorized_contact_phone: string | null
          bhf_id: string | null
          container_reference: string | null
          created_at: string | null
          device_serial_number: string | null
          encrypted_credentials: Json | null
          environment: string | null
          id: string
          initialized_at: string | null
          institution_id: string
          last_error: string | null
          last_health_check_at: string | null
          legal_business_name: string | null
          next_retry_at: string | null
          secret_reference: string | null
          status: string
          tpin: string | null
          updated_at: string | null
          vsdc_base_url: string | null
          vsdc_internal_url: string | null
        }
        Insert: {
          authorized_contact_email?: string | null
          authorized_contact_phone?: string | null
          bhf_id?: string | null
          container_reference?: string | null
          created_at?: string | null
          device_serial_number?: string | null
          encrypted_credentials?: Json | null
          environment?: string | null
          id?: string
          initialized_at?: string | null
          institution_id: string
          last_error?: string | null
          last_health_check_at?: string | null
          legal_business_name?: string | null
          next_retry_at?: string | null
          secret_reference?: string | null
          status?: string
          tpin?: string | null
          updated_at?: string | null
          vsdc_base_url?: string | null
          vsdc_internal_url?: string | null
        }
        Update: {
          authorized_contact_email?: string | null
          authorized_contact_phone?: string | null
          bhf_id?: string | null
          container_reference?: string | null
          created_at?: string | null
          device_serial_number?: string | null
          encrypted_credentials?: Json | null
          environment?: string | null
          id?: string
          initialized_at?: string | null
          institution_id?: string
          last_error?: string | null
          last_health_check_at?: string | null
          legal_business_name?: string | null
          next_retry_at?: string | null
          secret_reference?: string | null
          status?: string
          tpin?: string | null
          updated_at?: string | null
          vsdc_base_url?: string | null
          vsdc_internal_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_smart_invoice_settings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_smart_invoice_settings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_smart_invoice_settings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      institution_specialties: {
        Row: {
          created_at: string | null
          id: string
          institution_id: string
          is_primary: boolean | null
          specialty_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          institution_id: string
          is_primary?: boolean | null
          specialty_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          institution_id?: string
          is_primary?: boolean | null
          specialty_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_specialties_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_specialties_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_specialties_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "institution_specialties_specialty_id_fkey"
            columns: ["specialty_id"]
            isOneToOne: false
            referencedRelation: "clinic_specialty_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_staff: {
        Row: {
          created_at: string | null
          department: string | null
          email: string | null
          employee_id: string | null
          employment_type: string | null
          end_date: string | null
          hired_date: string | null
          id: string
          institution_id: string | null
          is_active: boolean | null
          license_number: string | null
          phone: string | null
          provider_id: string | null
          qualification: string | null
          role: string
          specialty: string | null
          specialty_id: string | null
          specialty_role_id: string | null
          staff_type: string | null
          start_date: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          department?: string | null
          email?: string | null
          employee_id?: string | null
          employment_type?: string | null
          end_date?: string | null
          hired_date?: string | null
          id?: string
          institution_id?: string | null
          is_active?: boolean | null
          license_number?: string | null
          phone?: string | null
          provider_id?: string | null
          qualification?: string | null
          role: string
          specialty?: string | null
          specialty_id?: string | null
          specialty_role_id?: string | null
          staff_type?: string | null
          start_date?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          department?: string | null
          email?: string | null
          employee_id?: string | null
          employment_type?: string | null
          end_date?: string | null
          hired_date?: string | null
          id?: string
          institution_id?: string | null
          is_active?: boolean | null
          license_number?: string | null
          phone?: string | null
          provider_id?: string | null
          qualification?: string | null
          role?: string
          specialty?: string | null
          specialty_id?: string | null
          specialty_role_id?: string | null
          staff_type?: string | null
          start_date?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_staff_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_staff_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_staff_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "institution_staff_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_staff_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_staff_specialty_id_fkey"
            columns: ["specialty_id"]
            isOneToOne: false
            referencedRelation: "clinic_specialty_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_staff_specialty_role_id_fkey"
            columns: ["specialty_role_id"]
            isOneToOne: false
            referencedRelation: "specialty_staff_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_type_configurations: {
        Row: {
          billing_configurations: Json | null
          compliance_requirements: Json | null
          created_at: string | null
          default_settings: Json | null
          display_name: string
          id: string
          institution_type: string
          optional_fields: Json | null
          required_fields: Json | null
          updated_at: string | null
          workflow_templates: Json | null
        }
        Insert: {
          billing_configurations?: Json | null
          compliance_requirements?: Json | null
          created_at?: string | null
          default_settings?: Json | null
          display_name: string
          id?: string
          institution_type: string
          optional_fields?: Json | null
          required_fields?: Json | null
          updated_at?: string | null
          workflow_templates?: Json | null
        }
        Update: {
          billing_configurations?: Json | null
          compliance_requirements?: Json | null
          created_at?: string | null
          default_settings?: Json | null
          display_name?: string
          id?: string
          institution_type?: string
          optional_fields?: Json | null
          required_fields?: Json | null
          updated_at?: string | null
          workflow_templates?: Json | null
        }
        Relationships: []
      }
      institution_types: {
        Row: {
          code: string
          color_class: string | null
          created_at: string | null
          description: string | null
          display_order: number | null
          icon_name: string | null
          id: string
          is_active: boolean
          name: string
          tier: string | null
        }
        Insert: {
          code: string
          color_class?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon_name?: string | null
          id?: string
          is_active?: boolean
          name: string
          tier?: string | null
        }
        Update: {
          code?: string
          color_class?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon_name?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tier?: string | null
        }
        Relationships: []
      }
      institution_wallet_transactions: {
        Row: {
          amount: number
          balance_after: number
          created_at: string
          created_by: string
          description: string | null
          id: string
          payment_id: string | null
          transaction_type: string
          wallet_id: string
        }
        Insert: {
          amount: number
          balance_after: number
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          payment_id?: string | null
          transaction_type: string
          wallet_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          payment_id?: string | null
          transaction_type?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_wallet_transactions_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "institution_wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_wallets: {
        Row: {
          balance: number
          created_at: string
          currency: string
          id: string
          institution_id: string
          updated_at: string
        }
        Insert: {
          balance?: number
          created_at?: string
          currency?: string
          id?: string
          institution_id: string
          updated_at?: string
        }
        Update: {
          balance?: number
          created_at?: string
          currency?: string
          id?: string
          institution_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      institution_zra_item_mappings: {
        Row: {
          catalog_item_id: string
          created_at: string | null
          default_price: number | null
          id: string
          institution_id: string
          is_active: boolean
          package_unit_code: string | null
          quantity_unit_code: string | null
          synced_at: string | null
          tax_type_code: string | null
          updated_at: string | null
          zra_item_class_code: string | null
          zra_item_code: string
          zra_item_type_code: string | null
        }
        Insert: {
          catalog_item_id: string
          created_at?: string | null
          default_price?: number | null
          id?: string
          institution_id: string
          is_active?: boolean
          package_unit_code?: string | null
          quantity_unit_code?: string | null
          synced_at?: string | null
          tax_type_code?: string | null
          updated_at?: string | null
          zra_item_class_code?: string | null
          zra_item_code: string
          zra_item_type_code?: string | null
        }
        Update: {
          catalog_item_id?: string
          created_at?: string | null
          default_price?: number | null
          id?: string
          institution_id?: string
          is_active?: boolean
          package_unit_code?: string | null
          quantity_unit_code?: string | null
          synced_at?: string | null
          tax_type_code?: string | null
          updated_at?: string | null
          zra_item_class_code?: string | null
          zra_item_code?: string
          zra_item_type_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_zra_item_mappings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_zra_item_mappings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_zra_item_mappings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      insurance_cards: {
        Row: {
          back_image_url: string | null
          created_at: string
          front_image_url: string
          id: string
          ocr_data: Json | null
          patient_id: string
          updated_at: string
          verification_notes: string | null
          verification_status: string
        }
        Insert: {
          back_image_url?: string | null
          created_at?: string
          front_image_url: string
          id?: string
          ocr_data?: Json | null
          patient_id: string
          updated_at?: string
          verification_notes?: string | null
          verification_status?: string
        }
        Update: {
          back_image_url?: string | null
          created_at?: string
          front_image_url?: string
          id?: string
          ocr_data?: Json | null
          patient_id?: string
          updated_at?: string
          verification_notes?: string | null
          verification_status?: string
        }
        Relationships: []
      }
      insurance_claims: {
        Row: {
          approved_amount: number | null
          claim_amount: number
          claim_number: string | null
          claim_type: string | null
          claimed_amount: number | null
          created_at: string
          created_by: string
          diagnosis_codes: string[] | null
          documents: Json | null
          hospital_billing_id: string | null
          id: string
          institution_id: string
          insurance_provider: string
          invoice_id: string | null
          notes: string | null
          patient_id: string | null
          patient_name: string
          policy_number: string
          procedure_codes: string[] | null
          processed_at: string | null
          rejection_reason: string | null
          service_date: string | null
          status: string
          submitted_at: string
          updated_at: string
        }
        Insert: {
          approved_amount?: number | null
          claim_amount: number
          claim_number?: string | null
          claim_type?: string | null
          claimed_amount?: number | null
          created_at?: string
          created_by: string
          diagnosis_codes?: string[] | null
          documents?: Json | null
          hospital_billing_id?: string | null
          id?: string
          institution_id: string
          insurance_provider: string
          invoice_id?: string | null
          notes?: string | null
          patient_id?: string | null
          patient_name: string
          policy_number: string
          procedure_codes?: string[] | null
          processed_at?: string | null
          rejection_reason?: string | null
          service_date?: string | null
          status?: string
          submitted_at?: string
          updated_at?: string
        }
        Update: {
          approved_amount?: number | null
          claim_amount?: number
          claim_number?: string | null
          claim_type?: string | null
          claimed_amount?: number | null
          created_at?: string
          created_by?: string
          diagnosis_codes?: string[] | null
          documents?: Json | null
          hospital_billing_id?: string | null
          id?: string
          institution_id?: string
          insurance_provider?: string
          invoice_id?: string | null
          notes?: string | null
          patient_id?: string | null
          patient_name?: string
          policy_number?: string
          procedure_codes?: string[] | null
          processed_at?: string | null
          rejection_reason?: string | null
          service_date?: string | null
          status?: string
          submitted_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "insurance_claims_hospital_billing_id_fkey"
            columns: ["hospital_billing_id"]
            isOneToOne: false
            referencedRelation: "hospital_billing"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insurance_claims_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insurance_claims_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insurance_claims_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "insurance_claims_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "billing_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insurance_claims_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insurance_claims_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_coverage_terms: {
        Row: {
          coverage_percentage: number
          notes: string | null
          provider_name: string
          updated_at: string
        }
        Insert: {
          coverage_percentage: number
          notes?: string | null
          provider_name: string
          updated_at?: string
        }
        Update: {
          coverage_percentage?: number
          notes?: string | null
          provider_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      insurance_information: {
        Row: {
          coverage_end_date: string | null
          coverage_start_date: string
          created_at: string | null
          group_number: string | null
          id: string
          patient_id: string
          policy_number: string
          provider_name: string
          updated_at: string | null
        }
        Insert: {
          coverage_end_date?: string | null
          coverage_start_date: string
          created_at?: string | null
          group_number?: string | null
          id?: string
          patient_id: string
          policy_number: string
          provider_name: string
          updated_at?: string | null
        }
        Update: {
          coverage_end_date?: string | null
          coverage_start_date?: string
          created_at?: string | null
          group_number?: string | null
          id?: string
          patient_id?: string
          policy_number?: string
          provider_name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insurance_information_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insurance_information_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_plans: {
        Row: {
          copay_amount: number | null
          coverage_details: Json | null
          created_at: string | null
          deductible: number | null
          id: string
          is_active: boolean | null
          plan_name: string
          plan_type: string
          provider_name: string
          updated_at: string | null
        }
        Insert: {
          copay_amount?: number | null
          coverage_details?: Json | null
          created_at?: string | null
          deductible?: number | null
          id?: string
          is_active?: boolean | null
          plan_name: string
          plan_type: string
          provider_name: string
          updated_at?: string | null
        }
        Update: {
          copay_amount?: number | null
          coverage_details?: Json | null
          created_at?: string | null
          deductible?: number | null
          id?: string
          is_active?: boolean | null
          plan_name?: string
          plan_type?: string
          provider_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      insurance_providers: {
        Row: {
          code: string
          contact_email: string | null
          contact_phone: string | null
          country_id: string | null
          created_at: string | null
          id: string
          is_active: boolean
          name: string
          website: string | null
        }
        Insert: {
          code: string
          contact_email?: string | null
          contact_phone?: string | null
          country_id?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          website?: string | null
        }
        Update: {
          code?: string
          contact_email?: string | null
          contact_phone?: string | null
          country_id?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insurance_providers_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_providers_config: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      insurance_verifications: {
        Row: {
          copay_amount: number | null
          coverage_details: Json | null
          coverage_percentage: number | null
          created_at: string | null
          deductible_remaining: number | null
          expiry_date: string | null
          id: string
          insurance_info_id: string | null
          patient_id: string
          pre_authorization_required: boolean | null
          updated_at: string | null
          verification_date: string | null
          verification_notes: string | null
          verification_status: string | null
          verified_by: string | null
        }
        Insert: {
          copay_amount?: number | null
          coverage_details?: Json | null
          coverage_percentage?: number | null
          created_at?: string | null
          deductible_remaining?: number | null
          expiry_date?: string | null
          id?: string
          insurance_info_id?: string | null
          patient_id: string
          pre_authorization_required?: boolean | null
          updated_at?: string | null
          verification_date?: string | null
          verification_notes?: string | null
          verification_status?: string | null
          verified_by?: string | null
        }
        Update: {
          copay_amount?: number | null
          coverage_details?: Json | null
          coverage_percentage?: number | null
          created_at?: string | null
          deductible_remaining?: number | null
          expiry_date?: string | null
          id?: string
          insurance_info_id?: string | null
          patient_id?: string
          pre_authorization_required?: boolean | null
          updated_at?: string | null
          verification_date?: string | null
          verification_notes?: string | null
          verification_status?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insurance_verifications_insurance_info_id_fkey"
            columns: ["insurance_info_id"]
            isOneToOne: false
            referencedRelation: "insurance_information"
            referencedColumns: ["id"]
          },
        ]
      }
      intake_forms: {
        Row: {
          allergies: Json | null
          appointment_id: string | null
          consent_signed: boolean | null
          consent_signed_at: string | null
          created_at: string | null
          current_medications: Json | null
          emergency_contact: Json | null
          form_type: string
          id: string
          insurance_info: Json | null
          medical_history: Json | null
          patient_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string | null
          updated_at: string | null
        }
        Insert: {
          allergies?: Json | null
          appointment_id?: string | null
          consent_signed?: boolean | null
          consent_signed_at?: string | null
          created_at?: string | null
          current_medications?: Json | null
          emergency_contact?: Json | null
          form_type?: string
          id?: string
          insurance_info?: Json | null
          medical_history?: Json | null
          patient_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string | null
          updated_at?: string | null
        }
        Update: {
          allergies?: Json | null
          appointment_id?: string | null
          consent_signed?: boolean | null
          consent_signed_at?: string | null
          created_at?: string | null
          current_medications?: Json | null
          emergency_contact?: Json | null
          form_type?: string
          id?: string
          insurance_info?: Json | null
          medical_history?: Json | null
          patient_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "intake_forms_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "intake_forms_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "intake_forms_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "intake_forms_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "intake_forms_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_reconciliation: {
        Row: {
          created_at: string | null
          discrepancies_found: number | null
          id: string
          institution_id: string
          notes: string | null
          reconciled_by: string | null
          reconciliation_date: string
          status: string | null
          total_discrepancy_value: number | null
          total_items_checked: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          discrepancies_found?: number | null
          id?: string
          institution_id: string
          notes?: string | null
          reconciled_by?: string | null
          reconciliation_date?: string
          status?: string | null
          total_discrepancy_value?: number | null
          total_items_checked?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          discrepancies_found?: number | null
          id?: string
          institution_id?: string
          notes?: string | null
          reconciled_by?: string | null
          reconciliation_date?: string
          status?: string | null
          total_discrepancy_value?: number | null
          total_items_checked?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_reconciliation_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_reconciliation_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_reconciliation_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      inventory_reconciliation_details: {
        Row: {
          actual_quantity: number
          created_at: string | null
          discrepancy_quantity: number | null
          discrepancy_value: number | null
          expected_quantity: number
          id: string
          medication_inventory_id: string | null
          reason: string | null
          reconciliation_id: string
          resolved: boolean | null
        }
        Insert: {
          actual_quantity: number
          created_at?: string | null
          discrepancy_quantity?: number | null
          discrepancy_value?: number | null
          expected_quantity: number
          id?: string
          medication_inventory_id?: string | null
          reason?: string | null
          reconciliation_id: string
          resolved?: boolean | null
        }
        Update: {
          actual_quantity?: number
          created_at?: string | null
          discrepancy_quantity?: number | null
          discrepancy_value?: number | null
          expected_quantity?: number
          id?: string
          medication_inventory_id?: string | null
          reason?: string | null
          reconciliation_id?: string
          resolved?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_reconciliation_details_medication_inventory_id_fkey"
            columns: ["medication_inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory_status_enhanced_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_reconciliation_details_medication_inventory_id_fkey"
            columns: ["medication_inventory_id"]
            isOneToOne: false
            referencedRelation: "medication_inventory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_reconciliation_details_reconciliation_id_fkey"
            columns: ["reconciliation_id"]
            isOneToOne: false
            referencedRelation: "inventory_reconciliation"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_transactions: {
        Row: {
          created_at: string
          id: string
          invoice_number: string | null
          medication_inventory_id: string
          notes: string | null
          performed_by: string | null
          prescription_id: string | null
          quantity: number
          supplier: string | null
          transaction_date: string
          transaction_type: string
          unit_price: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          invoice_number?: string | null
          medication_inventory_id: string
          notes?: string | null
          performed_by?: string | null
          prescription_id?: string | null
          quantity: number
          supplier?: string | null
          transaction_date?: string
          transaction_type: string
          unit_price?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          invoice_number?: string | null
          medication_inventory_id?: string
          notes?: string | null
          performed_by?: string | null
          prescription_id?: string | null
          quantity?: number
          supplier?: string | null
          transaction_date?: string
          transaction_type?: string
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_transactions_medication_inventory_id_fkey"
            columns: ["medication_inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory_status_enhanced_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_transactions_medication_inventory_id_fkey"
            columns: ["medication_inventory_id"]
            isOneToOne: false
            referencedRelation: "medication_inventory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_transactions_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "comprehensive_prescriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      iot_devices: {
        Row: {
          battery_level: number | null
          connection_type: string | null
          created_at: string | null
          device_id: string
          device_name: string
          device_type: string
          firmware_version: string | null
          id: string
          is_active: boolean | null
          last_sync: string | null
          metadata: Json | null
          user_id: string
        }
        Insert: {
          battery_level?: number | null
          connection_type?: string | null
          created_at?: string | null
          device_id: string
          device_name: string
          device_type: string
          firmware_version?: string | null
          id?: string
          is_active?: boolean | null
          last_sync?: string | null
          metadata?: Json | null
          user_id: string
        }
        Update: {
          battery_level?: number | null
          connection_type?: string | null
          created_at?: string | null
          device_id?: string
          device_name?: string
          device_type?: string
          firmware_version?: string | null
          id?: string
          is_active?: boolean | null
          last_sync?: string | null
          metadata?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      job_applications: {
        Row: {
          applicant_email: string
          applicant_id: string | null
          applicant_name: string
          applicant_phone: string | null
          application_date: string
          cover_letter: string | null
          created_at: string | null
          id: string
          interview_date: string | null
          interview_notes: string | null
          job_posting_id: string
          offer_details: Json | null
          rejection_reason: string | null
          resume_url: string | null
          reviewed_by: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          applicant_email: string
          applicant_id?: string | null
          applicant_name: string
          applicant_phone?: string | null
          application_date?: string
          cover_letter?: string | null
          created_at?: string | null
          id?: string
          interview_date?: string | null
          interview_notes?: string | null
          job_posting_id: string
          offer_details?: Json | null
          rejection_reason?: string | null
          resume_url?: string | null
          reviewed_by?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          applicant_email?: string
          applicant_id?: string | null
          applicant_name?: string
          applicant_phone?: string | null
          application_date?: string
          cover_letter?: string | null
          created_at?: string | null
          id?: string
          interview_date?: string | null
          interview_notes?: string | null
          job_posting_id?: string
          offer_details?: Json | null
          rejection_reason?: string | null
          resume_url?: string | null
          reviewed_by?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_applicant_id_fkey"
            columns: ["applicant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_applications_applicant_id_fkey"
            columns: ["applicant_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_applications_job_posting_id_fkey"
            columns: ["job_posting_id"]
            isOneToOne: false
            referencedRelation: "job_postings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_applications_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_applications_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      job_postings: {
        Row: {
          benefits: string | null
          closing_date: string | null
          created_at: string | null
          created_by: string | null
          department_id: string | null
          employment_type: string | null
          experience_level: string
          id: string
          institution_id: string
          job_description: string
          job_title: string
          location: string | null
          posted_date: string | null
          requirements: string | null
          responsibilities: string | null
          salary_currency: string | null
          salary_max: number | null
          salary_min: number | null
          status: string | null
          updated_at: string | null
          vacancy_count: number | null
        }
        Insert: {
          benefits?: string | null
          closing_date?: string | null
          created_at?: string | null
          created_by?: string | null
          department_id?: string | null
          employment_type?: string | null
          experience_level?: string
          id?: string
          institution_id: string
          job_description: string
          job_title: string
          location?: string | null
          posted_date?: string | null
          requirements?: string | null
          responsibilities?: string | null
          salary_currency?: string | null
          salary_max?: number | null
          salary_min?: number | null
          status?: string | null
          updated_at?: string | null
          vacancy_count?: number | null
        }
        Update: {
          benefits?: string | null
          closing_date?: string | null
          created_at?: string | null
          created_by?: string | null
          department_id?: string | null
          employment_type?: string | null
          experience_level?: string
          id?: string
          institution_id?: string
          job_description?: string
          job_title?: string
          location?: string | null
          posted_date?: string | null
          requirements?: string | null
          responsibilities?: string | null
          salary_currency?: string | null
          salary_max?: number | null
          salary_min?: number | null
          status?: string | null
          updated_at?: string | null
          vacancy_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "job_postings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_postings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_postings_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_postings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_postings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_postings_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      journal_entries: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string | null
          created_by: string | null
          description: string
          entry_date: string
          entry_number: string
          entry_type: string | null
          id: string
          institution_id: string
          reference_number: string | null
          status: string | null
          total_credit: number
          total_debit: number
          updated_at: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          created_by?: string | null
          description: string
          entry_date?: string
          entry_number: string
          entry_type?: string | null
          id?: string
          institution_id: string
          reference_number?: string | null
          status?: string | null
          total_credit?: number
          total_debit?: number
          updated_at?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string
          entry_date?: string
          entry_number?: string
          entry_type?: string | null
          id?: string
          institution_id?: string
          reference_number?: string | null
          status?: string | null
          total_credit?: number
          total_debit?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "journal_entries_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      journal_entry_lines: {
        Row: {
          account_id: string
          created_at: string | null
          credit_amount: number
          debit_amount: number
          description: string | null
          id: string
          journal_entry_id: string
          line_number: number
        }
        Insert: {
          account_id: string
          created_at?: string | null
          credit_amount?: number
          debit_amount?: number
          description?: string | null
          id?: string
          journal_entry_id: string
          line_number: number
        }
        Update: {
          account_id?: string
          created_at?: string | null
          credit_amount?: number
          debit_amount?: number
          description?: string | null
          id?: string
          journal_entry_id?: string
          line_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "journal_entry_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      kb_articles: {
        Row: {
          body: string
          category: string
          created_at: string | null
          id: string
          is_published: boolean | null
          slug: string
          tags: string[] | null
          title: string
          updated_at: string | null
          view_count: number | null
        }
        Insert: {
          body: string
          category?: string
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          slug: string
          tags?: string[] | null
          title: string
          updated_at?: string | null
          view_count?: number | null
        }
        Update: {
          body?: string
          category?: string
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          slug?: string
          tags?: string[] | null
          title?: string
          updated_at?: string | null
          view_count?: number | null
        }
        Relationships: []
      }
      lab_reflex_tests: {
        Row: {
          auto_add: boolean | null
          charge_amount: number | null
          created_at: string | null
          hospital_id: string
          id: string
          is_active: boolean | null
          primary_test_name: string
          reflex_test_name: string
          trigger_condition: string
        }
        Insert: {
          auto_add?: boolean | null
          charge_amount?: number | null
          created_at?: string | null
          hospital_id: string
          id?: string
          is_active?: boolean | null
          primary_test_name: string
          reflex_test_name: string
          trigger_condition: string
        }
        Update: {
          auto_add?: boolean | null
          charge_amount?: number | null
          created_at?: string | null
          hospital_id?: string
          id?: string
          is_active?: boolean | null
          primary_test_name?: string
          reflex_test_name?: string
          trigger_condition?: string
        }
        Relationships: [
          {
            foreignKeyName: "lab_reflex_tests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_reflex_tests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_reflex_tests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      lab_requests: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          patient_id: string | null
          priority: string | null
          provider_id: string | null
          status: string | null
          test_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          patient_id?: string | null
          priority?: string | null
          provider_id?: string | null
          status?: string | null
          test_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          patient_id?: string | null
          priority?: string | null
          provider_id?: string | null
          status?: string | null
          test_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lab_requests_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "lab_tests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_requests_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "lab_tests_patient_view"
            referencedColumns: ["id"]
          },
        ]
      }
      lab_results: {
        Row: {
          created_at: string | null
          document_url: string | null
          id: string
          is_abnormal: boolean | null
          notes: string | null
          patient_id: string
          reference_range: string | null
          request_id: string | null
          result_value: string
          technician_id: string | null
          test_date: string
          test_id: string | null
          test_name: string
          unit: string | null
          verified_at: string | null
        }
        Insert: {
          created_at?: string | null
          document_url?: string | null
          id?: string
          is_abnormal?: boolean | null
          notes?: string | null
          patient_id: string
          reference_range?: string | null
          request_id?: string | null
          result_value: string
          technician_id?: string | null
          test_date: string
          test_id?: string | null
          test_name: string
          unit?: string | null
          verified_at?: string | null
        }
        Update: {
          created_at?: string | null
          document_url?: string | null
          id?: string
          is_abnormal?: boolean | null
          notes?: string | null
          patient_id?: string
          reference_range?: string | null
          request_id?: string | null
          result_value?: string
          technician_id?: string | null
          test_date?: string
          test_id?: string | null
          test_name?: string
          unit?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lab_results_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_results_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_results_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "lab_tests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_results_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "lab_tests_patient_view"
            referencedColumns: ["id"]
          },
        ]
      }
      lab_test_catalog: {
        Row: {
          category: string
          created_at: string | null
          description: string | null
          id: string
          name: string
          price: number
        }
        Insert: {
          category: string
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          price: number
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          price?: number
        }
        Relationships: []
      }
      lab_test_requests: {
        Row: {
          completed_at: string | null
          id: string
          institution_id: string
          notes: string | null
          patient_id: string
          requested_at: string | null
          requested_by: string
          results: string | null
          status: string | null
          test_id: string
        }
        Insert: {
          completed_at?: string | null
          id?: string
          institution_id: string
          notes?: string | null
          patient_id: string
          requested_at?: string | null
          requested_by: string
          results?: string | null
          status?: string | null
          test_id: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          institution_id?: string
          notes?: string | null
          patient_id?: string
          requested_at?: string | null
          requested_by?: string
          results?: string | null
          status?: string | null
          test_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lab_test_requests_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_test_requests_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_test_requests_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "lab_test_requests_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "lab_tests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_test_requests_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "lab_tests_patient_view"
            referencedColumns: ["id"]
          },
        ]
      }
      lab_tests: {
        Row: {
          admission_id: string | null
          balance: number | null
          created_at: string | null
          entered_by: string | null
          external_referrer_facility: string | null
          external_referrer_name: string | null
          id: string
          institution_id: string | null
          insurance_claim_id: string | null
          lab_id: string
          notes: string | null
          order_source: string
          ordered_by: string | null
          patient_id: string
          payment_status: string | null
          performed_by: string | null
          price: number | null
          priority: string | null
          result: Json | null
          result_summary: string | null
          results_date: string | null
          sample_collected_at: string | null
          sample_type: string | null
          status: string | null
          test_category: string | null
          test_number: string
          test_type: string
          total_amount: number | null
          updated_at: string | null
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          admission_id?: string | null
          balance?: number | null
          created_at?: string | null
          entered_by?: string | null
          external_referrer_facility?: string | null
          external_referrer_name?: string | null
          id?: string
          institution_id?: string | null
          insurance_claim_id?: string | null
          lab_id: string
          notes?: string | null
          order_source?: string
          ordered_by?: string | null
          patient_id: string
          payment_status?: string | null
          performed_by?: string | null
          price?: number | null
          priority?: string | null
          result?: Json | null
          result_summary?: string | null
          results_date?: string | null
          sample_collected_at?: string | null
          sample_type?: string | null
          status?: string | null
          test_category?: string | null
          test_number: string
          test_type: string
          total_amount?: number | null
          updated_at?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          admission_id?: string | null
          balance?: number | null
          created_at?: string | null
          entered_by?: string | null
          external_referrer_facility?: string | null
          external_referrer_name?: string | null
          id?: string
          institution_id?: string | null
          insurance_claim_id?: string | null
          lab_id?: string
          notes?: string | null
          order_source?: string
          ordered_by?: string | null
          patient_id?: string
          payment_status?: string | null
          performed_by?: string | null
          price?: number | null
          priority?: string | null
          result?: Json | null
          result_summary?: string | null
          results_date?: string | null
          sample_collected_at?: string | null
          sample_type?: string | null
          status?: string | null
          test_category?: string | null
          test_number?: string
          test_type?: string
          total_amount?: number | null
          updated_at?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lab_tests_admission_id_fkey"
            columns: ["admission_id"]
            isOneToOne: false
            referencedRelation: "hospital_admissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_entered_by_fkey"
            columns: ["entered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_entered_by_fkey"
            columns: ["entered_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "lab_tests_insurance_claim_id_fkey"
            columns: ["insurance_claim_id"]
            isOneToOne: false
            referencedRelation: "insurance_verifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_lab_id_fkey"
            columns: ["lab_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_lab_id_fkey"
            columns: ["lab_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_lab_id_fkey"
            columns: ["lab_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "lab_tests_ordered_by_fkey"
            columns: ["ordered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_ordered_by_fkey"
            columns: ["ordered_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      leave_balances: {
        Row: {
          balance_days: number
          carried_forward_days: number
          created_at: string | null
          employee_id: string
          id: string
          leave_type_id: string
          pending_days: number
          total_days: number
          updated_at: string | null
          used_days: number
          year: number
        }
        Insert: {
          balance_days?: number
          carried_forward_days?: number
          created_at?: string | null
          employee_id: string
          id?: string
          leave_type_id: string
          pending_days?: number
          total_days?: number
          updated_at?: string | null
          used_days?: number
          year: number
        }
        Update: {
          balance_days?: number
          carried_forward_days?: number
          created_at?: string | null
          employee_id?: string
          id?: string
          leave_type_id?: string
          pending_days?: number
          total_days?: number
          updated_at?: string | null
          used_days?: number
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "leave_balances_leave_type_id_fkey"
            columns: ["leave_type_id"]
            isOneToOne: false
            referencedRelation: "leave_types"
            referencedColumns: ["id"]
          },
        ]
      }
      leave_history: {
        Row: {
          approved_by: string | null
          created_at: string | null
          employee_id: string
          end_date: string
          id: string
          leave_request_id: string | null
          leave_type_id: string
          start_date: string
          status: string
          total_days: number
        }
        Insert: {
          approved_by?: string | null
          created_at?: string | null
          employee_id: string
          end_date: string
          id?: string
          leave_request_id?: string | null
          leave_type_id: string
          start_date: string
          status: string
          total_days: number
        }
        Update: {
          approved_by?: string | null
          created_at?: string | null
          employee_id?: string
          end_date?: string
          id?: string
          leave_request_id?: string | null
          leave_type_id?: string
          start_date?: string
          status?: string
          total_days?: number
        }
        Relationships: [
          {
            foreignKeyName: "leave_history_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_history_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_history_leave_request_id_fkey"
            columns: ["leave_request_id"]
            isOneToOne: false
            referencedRelation: "leave_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_history_leave_type_id_fkey"
            columns: ["leave_type_id"]
            isOneToOne: false
            referencedRelation: "leave_types"
            referencedColumns: ["id"]
          },
        ]
      }
      leave_requests: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          end_date: string
          id: string
          institution_id: string
          leave_type: Database["public"]["Enums"]["leave_type"]
          reason: string | null
          rejection_reason: string | null
          staff_id: string
          start_date: string
          status: Database["public"]["Enums"]["leave_status"]
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          end_date: string
          id?: string
          institution_id: string
          leave_type: Database["public"]["Enums"]["leave_type"]
          reason?: string | null
          rejection_reason?: string | null
          staff_id: string
          start_date: string
          status?: Database["public"]["Enums"]["leave_status"]
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          end_date?: string
          id?: string
          institution_id?: string
          leave_type?: Database["public"]["Enums"]["leave_type"]
          reason?: string | null
          rejection_reason?: string | null
          staff_id?: string
          start_date?: string
          status?: Database["public"]["Enums"]["leave_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leave_requests_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_requests_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_requests_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      leave_types: {
        Row: {
          created_at: string | null
          days_allowed_per_year: number
          description: string | null
          id: string
          institution_id: string
          is_active: boolean | null
          is_carry_forward: boolean | null
          is_paid: boolean | null
          leave_code: string
          leave_name: string
          max_carry_forward_days: number | null
          requires_approval: boolean | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          days_allowed_per_year?: number
          description?: string | null
          id?: string
          institution_id: string
          is_active?: boolean | null
          is_carry_forward?: boolean | null
          is_paid?: boolean | null
          leave_code: string
          leave_name: string
          max_carry_forward_days?: number | null
          requires_approval?: boolean | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          days_allowed_per_year?: number
          description?: string | null
          id?: string
          institution_id?: string
          is_active?: boolean | null
          is_carry_forward?: boolean | null
          is_paid?: boolean | null
          leave_code?: string
          leave_name?: string
          max_carry_forward_days?: number | null
          requires_approval?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leave_types_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_types_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_types_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      lenco_payments: {
        Row: {
          amount: number
          country: string
          created_at: string
          currency: string
          id: string
          lenco_collection_id: string | null
          lenco_lenco_reference: string | null
          lenco_reference: string
          metadata: Json | null
          operator: string | null
          phone: string | null
          reference_id: string | null
          reference_type: string
          result_message: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          country?: string
          created_at?: string
          currency?: string
          id?: string
          lenco_collection_id?: string | null
          lenco_lenco_reference?: string | null
          lenco_reference: string
          metadata?: Json | null
          operator?: string | null
          phone?: string | null
          reference_id?: string | null
          reference_type: string
          result_message?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          country?: string
          created_at?: string
          currency?: string
          id?: string
          lenco_collection_id?: string | null
          lenco_lenco_reference?: string | null
          lenco_reference?: string
          metadata?: Json | null
          operator?: string | null
          phone?: string | null
          reference_id?: string | null
          reference_type?: string
          result_message?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      lens_orders: {
        Row: {
          created_at: string
          created_by: string | null
          dispensed_at: string | null
          frame: string | null
          id: string
          institution_id: string | null
          lens_type: string | null
          notes: string | null
          ordered_at: string | null
          patient_id: string
          patient_name: string | null
          prescription_id: string | null
          ready_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          dispensed_at?: string | null
          frame?: string | null
          id?: string
          institution_id?: string | null
          lens_type?: string | null
          notes?: string | null
          ordered_at?: string | null
          patient_id: string
          patient_name?: string | null
          prescription_id?: string | null
          ready_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          dispensed_at?: string | null
          frame?: string | null
          id?: string
          institution_id?: string | null
          lens_type?: string | null
          notes?: string | null
          ordered_at?: string | null
          patient_id?: string
          patient_name?: string | null
          prescription_id?: string | null
          ready_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lens_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lens_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lens_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "lens_orders_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "optical_prescriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      lis_machines: {
        Row: {
          connection_status: string | null
          created_at: string | null
          id: string
          institution_id: string
          ip_address: string | null
          is_active: boolean | null
          last_heartbeat: string | null
          machine_id: string | null
          machine_name: string
          manufacturer: string
          model: string
          port: number | null
          protocol: string | null
          test_mapping: Json | null
          updated_at: string | null
        }
        Insert: {
          connection_status?: string | null
          created_at?: string | null
          id?: string
          institution_id: string
          ip_address?: string | null
          is_active?: boolean | null
          last_heartbeat?: string | null
          machine_id?: string | null
          machine_name: string
          manufacturer: string
          model: string
          port?: number | null
          protocol?: string | null
          test_mapping?: Json | null
          updated_at?: string | null
        }
        Update: {
          connection_status?: string | null
          created_at?: string | null
          id?: string
          institution_id?: string
          ip_address?: string | null
          is_active?: boolean | null
          last_heartbeat?: string | null
          machine_id?: string | null
          machine_name?: string
          manufacturer?: string
          model?: string
          port?: number | null
          protocol?: string | null
          test_mapping?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lis_machines_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lis_machines_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lis_machines_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      lis_results: {
        Row: {
          abnormal_flag: string | null
          created_at: string | null
          error_message: string | null
          id: string
          institution_id: string
          lab_test_id: string | null
          machine_id: string
          mapped_test_type: string | null
          patient_id: string | null
          processed_at: string | null
          protocol: string
          raw_message: string
          reference_range: string | null
          result_timestamp: string | null
          result_value: string
          sample_id: string | null
          status: string | null
          test_code: string
          test_name: string | null
          unit: string | null
        }
        Insert: {
          abnormal_flag?: string | null
          created_at?: string | null
          error_message?: string | null
          id?: string
          institution_id: string
          lab_test_id?: string | null
          machine_id: string
          mapped_test_type?: string | null
          patient_id?: string | null
          processed_at?: string | null
          protocol: string
          raw_message: string
          reference_range?: string | null
          result_timestamp?: string | null
          result_value: string
          sample_id?: string | null
          status?: string | null
          test_code: string
          test_name?: string | null
          unit?: string | null
        }
        Update: {
          abnormal_flag?: string | null
          created_at?: string | null
          error_message?: string | null
          id?: string
          institution_id?: string
          lab_test_id?: string | null
          machine_id?: string
          mapped_test_type?: string | null
          patient_id?: string | null
          processed_at?: string | null
          protocol?: string
          raw_message?: string
          reference_range?: string | null
          result_timestamp?: string | null
          result_value?: string
          sample_id?: string | null
          status?: string | null
          test_code?: string
          test_name?: string | null
          unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lis_results_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lis_results_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lis_results_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "lis_results_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "lis_machines"
            referencedColumns: ["id"]
          },
        ]
      }
      location_updates: {
        Row: {
          delivery_id: string
          id: string
          latitude: number
          longitude: number
          notes: string | null
          timestamp: string | null
        }
        Insert: {
          delivery_id: string
          id?: string
          latitude: number
          longitude: number
          notes?: string | null
          timestamp?: string | null
        }
        Update: {
          delivery_id?: string
          id?: string
          latitude?: number
          longitude?: number
          notes?: string | null
          timestamp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "location_updates_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "delivery_tracking"
            referencedColumns: ["id"]
          },
        ]
      }
      login_security_log: {
        Row: {
          browser: string | null
          created_at: string | null
          description: string | null
          email: string
          event_type: string
          id: string
          ip_address: string | null
          platform: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          browser?: string | null
          created_at?: string | null
          description?: string | null
          email: string
          event_type?: string
          id?: string
          ip_address?: string | null
          platform?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          browser?: string | null
          created_at?: string | null
          description?: string | null
          email?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          platform?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      maintenance_schedules: {
        Row: {
          asset_id: string | null
          assigned_to: string | null
          created_at: string | null
          created_by: string | null
          estimated_duration_hours: number | null
          frequency_days: number
          id: string
          institution_id: string
          instructions: string | null
          last_completed: string | null
          next_due: string
          schedule_type: string
          updated_at: string | null
        }
        Insert: {
          asset_id?: string | null
          assigned_to?: string | null
          created_at?: string | null
          created_by?: string | null
          estimated_duration_hours?: number | null
          frequency_days?: number
          id?: string
          institution_id: string
          instructions?: string | null
          last_completed?: string | null
          next_due: string
          schedule_type: string
          updated_at?: string | null
        }
        Update: {
          asset_id?: string | null
          assigned_to?: string | null
          created_at?: string | null
          created_by?: string | null
          estimated_duration_hours?: number | null
          frequency_days?: number
          id?: string
          institution_id?: string
          instructions?: string | null
          last_completed?: string | null
          next_due?: string
          schedule_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_schedules_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "asset_register"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_schedules_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "shareable_equipment"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_schedules_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_schedules_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_schedules_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      marketplace_products: {
        Row: {
          can_be_delivered: boolean
          category: string
          created_at: string | null
          description: string | null
          dosage: string
          generic_name: string | null
          id: string
          image_url: string | null
          is_active: boolean
          manufacturer: string | null
          medication_name: string
          pharmacy_id: string
          price: number
          requires_prescription: boolean
          stock_quantity: number
          updated_at: string | null
        }
        Insert: {
          can_be_delivered?: boolean
          category: string
          created_at?: string | null
          description?: string | null
          dosage: string
          generic_name?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          manufacturer?: string | null
          medication_name: string
          pharmacy_id: string
          price: number
          requires_prescription?: boolean
          stock_quantity?: number
          updated_at?: string | null
        }
        Update: {
          can_be_delivered?: boolean
          category?: string
          created_at?: string | null
          description?: string | null
          dosage?: string
          generic_name?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          manufacturer?: string | null
          medication_name?: string
          pharmacy_id?: string
          price?: number
          requires_prescription?: boolean
          stock_quantity?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_products_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_products_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_products_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      marketplace_sales: {
        Row: {
          app_owner_commission: number
          created_at: string | null
          id: string
          order_id: string
          patient_id: string
          pharmacy_commission: number
          pharmacy_id: string
          processed_at: string | null
          total_amount: number
        }
        Insert: {
          app_owner_commission: number
          created_at?: string | null
          id?: string
          order_id: string
          patient_id: string
          pharmacy_commission: number
          pharmacy_id: string
          processed_at?: string | null
          total_amount: number
        }
        Update: {
          app_owner_commission?: number
          created_at?: string | null
          id?: string
          order_id?: string
          patient_id?: string
          pharmacy_commission?: number
          pharmacy_id?: string
          processed_at?: string | null
          total_amount?: number
        }
        Relationships: []
      }
      medical_record_attachments: {
        Row: {
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          record_id: string
          uploaded_at: string | null
          uploaded_by: string | null
        }
        Insert: {
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          record_id: string
          uploaded_at?: string | null
          uploaded_by?: string | null
        }
        Update: {
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          record_id?: string
          uploaded_at?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "medical_record_attachments_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "comprehensive_medical_records"
            referencedColumns: ["id"]
          },
        ]
      }
      medical_record_audit: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          metadata: Json | null
          patient_id: string
          payload_hash: string
          prev_hash: string | null
          record_id: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          metadata?: Json | null
          patient_id: string
          payload_hash: string
          prev_hash?: string | null
          record_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          metadata?: Json | null
          patient_id?: string
          payload_hash?: string
          prev_hash?: string | null
          record_id?: string | null
        }
        Relationships: []
      }
      medical_record_types_config: {
        Row: {
          created_at: string
          icon_name: string | null
          id: string
          is_active: boolean
          label: string
          sort_order: number
          updated_at: string
          value: string
        }
        Insert: {
          created_at?: string
          icon_name?: string | null
          id?: string
          is_active?: boolean
          label: string
          sort_order?: number
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          icon_name?: string | null
          id?: string
          is_active?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      medical_shifts: {
        Row: {
          auto_assign_rotation: boolean
          break_duration_minutes: number
          created_at: string | null
          department_id: string | null
          end_time: string
          id: string
          institution_id: string
          is_active: boolean
          is_overnight: boolean
          requires_on_call: boolean
          rotation_pattern: string | null
          shift_name: string
          shift_type: string
          staff_requirements: Json | null
          start_time: string
          updated_at: string | null
        }
        Insert: {
          auto_assign_rotation?: boolean
          break_duration_minutes?: number
          created_at?: string | null
          department_id?: string | null
          end_time: string
          id?: string
          institution_id: string
          is_active?: boolean
          is_overnight?: boolean
          requires_on_call?: boolean
          rotation_pattern?: string | null
          shift_name: string
          shift_type: string
          staff_requirements?: Json | null
          start_time: string
          updated_at?: string | null
        }
        Update: {
          auto_assign_rotation?: boolean
          break_duration_minutes?: number
          created_at?: string | null
          department_id?: string | null
          end_time?: string
          id?: string
          institution_id?: string
          is_active?: boolean
          is_overnight?: boolean
          requires_on_call?: boolean
          rotation_pattern?: string | null
          shift_name?: string
          shift_type?: string
          staff_requirements?: Json | null
          start_time?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "medical_shifts_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medical_shifts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medical_shifts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medical_shifts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      medical_specialties: {
        Row: {
          category: string
          code: string
          created_at: string | null
          description: string | null
          display_order: number | null
          icon_name: string | null
          id: string
          is_active: boolean
          name: string
        }
        Insert: {
          category: string
          code: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon_name?: string | null
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          category?: string
          code?: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon_name?: string | null
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      medication_administration_records: {
        Row: {
          administered_by: string | null
          administered_time: string | null
          admission_id: string | null
          created_at: string
          dosage: string
          frequency: string
          hold_reason: string | null
          id: string
          institution_id: string
          medication_name: string
          not_given_reason: string | null
          notes: string | null
          patient_id: string
          patient_response: string | null
          prescription_id: string | null
          refusal_reason: string | null
          route: string
          scheduled_time: string
          status: string
          updated_at: string
          verified_by: string | null
          vital_signs_after: Json | null
          vital_signs_before: Json | null
        }
        Insert: {
          administered_by?: string | null
          administered_time?: string | null
          admission_id?: string | null
          created_at?: string
          dosage: string
          frequency: string
          hold_reason?: string | null
          id?: string
          institution_id: string
          medication_name: string
          not_given_reason?: string | null
          notes?: string | null
          patient_id: string
          patient_response?: string | null
          prescription_id?: string | null
          refusal_reason?: string | null
          route?: string
          scheduled_time: string
          status?: string
          updated_at?: string
          verified_by?: string | null
          vital_signs_after?: Json | null
          vital_signs_before?: Json | null
        }
        Update: {
          administered_by?: string | null
          administered_time?: string | null
          admission_id?: string | null
          created_at?: string
          dosage?: string
          frequency?: string
          hold_reason?: string | null
          id?: string
          institution_id?: string
          medication_name?: string
          not_given_reason?: string | null
          notes?: string | null
          patient_id?: string
          patient_response?: string | null
          prescription_id?: string | null
          refusal_reason?: string | null
          route?: string
          scheduled_time?: string
          status?: string
          updated_at?: string
          verified_by?: string | null
          vital_signs_after?: Json | null
          vital_signs_before?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "medication_administration_records_administered_by_fkey"
            columns: ["administered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_administration_records_administered_by_fkey"
            columns: ["administered_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_administration_records_admission_id_fkey"
            columns: ["admission_id"]
            isOneToOne: false
            referencedRelation: "hospital_admissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_administration_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_administration_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_administration_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "medication_administration_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_administration_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_administration_records_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "comprehensive_prescriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_administration_records_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_administration_records_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      medication_alerts: {
        Row: {
          adherence_tracking: boolean
          created_at: string
          dosage: string
          end_date: string | null
          frequency: string
          id: string
          interactions: string[] | null
          is_active: boolean
          last_taken: string | null
          medication_id: string | null
          medication_name: string
          missed_doses: number
          side_effects_to_watch: string[] | null
          start_date: string
          times: string[] | null
          total_doses: number
          updated_at: string
          user_id: string
        }
        Insert: {
          adherence_tracking?: boolean
          created_at?: string
          dosage: string
          end_date?: string | null
          frequency: string
          id?: string
          interactions?: string[] | null
          is_active?: boolean
          last_taken?: string | null
          medication_id?: string | null
          medication_name: string
          missed_doses?: number
          side_effects_to_watch?: string[] | null
          start_date: string
          times?: string[] | null
          total_doses?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          adherence_tracking?: boolean
          created_at?: string
          dosage?: string
          end_date?: string | null
          frequency?: string
          id?: string
          interactions?: string[] | null
          is_active?: boolean
          last_taken?: string | null
          medication_id?: string | null
          medication_name?: string
          missed_doses?: number
          side_effects_to_watch?: string[] | null
          start_date?: string
          times?: string[] | null
          total_doses?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      medication_dose_ranges: {
        Row: {
          aliases: string[] | null
          created_at: string | null
          dose_unit: string
          hepatic_warning: string | null
          id: string
          is_active: boolean | null
          max_daily_dose: number | null
          max_frequency_per_day: number | null
          max_single_dose: number | null
          medication_name: string
          min_single_dose: number | null
          notes: string | null
          pediatric_max_single_dose: number | null
          pediatric_mg_per_kg_max: number | null
          pediatric_mg_per_kg_min: number | null
          pregnancy_category: string | null
          renal_warning: string | null
        }
        Insert: {
          aliases?: string[] | null
          created_at?: string | null
          dose_unit?: string
          hepatic_warning?: string | null
          id?: string
          is_active?: boolean | null
          max_daily_dose?: number | null
          max_frequency_per_day?: number | null
          max_single_dose?: number | null
          medication_name: string
          min_single_dose?: number | null
          notes?: string | null
          pediatric_max_single_dose?: number | null
          pediatric_mg_per_kg_max?: number | null
          pediatric_mg_per_kg_min?: number | null
          pregnancy_category?: string | null
          renal_warning?: string | null
        }
        Update: {
          aliases?: string[] | null
          created_at?: string | null
          dose_unit?: string
          hepatic_warning?: string | null
          id?: string
          is_active?: boolean | null
          max_daily_dose?: number | null
          max_frequency_per_day?: number | null
          max_single_dose?: number | null
          medication_name?: string
          min_single_dose?: number | null
          notes?: string | null
          pediatric_max_single_dose?: number | null
          pediatric_mg_per_kg_max?: number | null
          pediatric_mg_per_kg_min?: number | null
          pregnancy_category?: string | null
          renal_warning?: string | null
        }
        Relationships: []
      }
      medication_frequency: {
        Row: {
          code: string
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean
          name: string
          times_per_day: number | null
        }
        Insert: {
          code: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          name: string
          times_per_day?: number | null
        }
        Update: {
          code?: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          name?: string
          times_per_day?: number | null
        }
        Relationships: []
      }
      medication_inventory: {
        Row: {
          batch_number: string | null
          cost_price: number | null
          created_at: string
          dosage: string
          expiry_date: string
          generic_name: string | null
          id: string
          institution_id: string
          manufacturer: string | null
          medication_name: string
          medication_type: Database["public"]["Enums"]["medication_type"]
          minimum_stock_level: number | null
          purchase_order_ref: string | null
          quantity_available: number
          supplier_name: string | null
          tax_template_id: string | null
          unit_price: number | null
          updated_at: string
        }
        Insert: {
          batch_number?: string | null
          cost_price?: number | null
          created_at?: string
          dosage: string
          expiry_date: string
          generic_name?: string | null
          id?: string
          institution_id: string
          manufacturer?: string | null
          medication_name: string
          medication_type: Database["public"]["Enums"]["medication_type"]
          minimum_stock_level?: number | null
          purchase_order_ref?: string | null
          quantity_available?: number
          supplier_name?: string | null
          tax_template_id?: string | null
          unit_price?: number | null
          updated_at?: string
        }
        Update: {
          batch_number?: string | null
          cost_price?: number | null
          created_at?: string
          dosage?: string
          expiry_date?: string
          generic_name?: string | null
          id?: string
          institution_id?: string
          manufacturer?: string | null
          medication_name?: string
          medication_type?: Database["public"]["Enums"]["medication_type"]
          minimum_stock_level?: number | null
          purchase_order_ref?: string | null
          quantity_available?: number
          supplier_name?: string | null
          tax_template_id?: string | null
          unit_price?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "medication_inventory_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_inventory_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_inventory_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "medication_inventory_tax_template_id_fkey"
            columns: ["tax_template_id"]
            isOneToOne: false
            referencedRelation: "tax_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      medication_reminders: {
        Row: {
          active: boolean | null
          created_at: string | null
          dosage: string
          end_date: string | null
          frequency: string
          id: string
          medication_name: string
          reminder_time: string[] | null
          start_date: string
          user_id: string
        }
        Insert: {
          active?: boolean | null
          created_at?: string | null
          dosage: string
          end_date?: string | null
          frequency: string
          id?: string
          medication_name: string
          reminder_time?: string[] | null
          start_date: string
          user_id: string
        }
        Update: {
          active?: boolean | null
          created_at?: string | null
          dosage?: string
          end_date?: string | null
          frequency?: string
          id?: string
          medication_name?: string
          reminder_time?: string[] | null
          start_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "medication_reminders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_reminders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      medication_scans: {
        Row: {
          barcode_scanned: string
          expected_barcode: string | null
          id: string
          institution_id: string | null
          location: string | null
          medication_name: string
          override_reason: string | null
          patient_id: string | null
          prescription_id: string | null
          scanned_at: string
          scanned_by: string | null
          verification_result: string
        }
        Insert: {
          barcode_scanned: string
          expected_barcode?: string | null
          id?: string
          institution_id?: string | null
          location?: string | null
          medication_name: string
          override_reason?: string | null
          patient_id?: string | null
          prescription_id?: string | null
          scanned_at?: string
          scanned_by?: string | null
          verification_result: string
        }
        Update: {
          barcode_scanned?: string
          expected_barcode?: string | null
          id?: string
          institution_id?: string | null
          location?: string | null
          medication_name?: string
          override_reason?: string | null
          patient_id?: string | null
          prescription_id?: string | null
          scanned_at?: string
          scanned_by?: string | null
          verification_result?: string
        }
        Relationships: [
          {
            foreignKeyName: "medication_scans_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_scans_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_scans_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "medication_scans_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_scans_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      medications: {
        Row: {
          created_at: string
          dosage: string
          end_date: string | null
          frequency: string
          id: string
          instructions: string | null
          is_active: boolean | null
          name: string
          next_dose: string | null
          refill_date: string | null
          remaining: number | null
          reminder_enabled: boolean | null
          reminder_times: string[] | null
          start_date: string | null
          total: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          dosage: string
          end_date?: string | null
          frequency: string
          id?: string
          instructions?: string | null
          is_active?: boolean | null
          name: string
          next_dose?: string | null
          refill_date?: string | null
          remaining?: number | null
          reminder_enabled?: boolean | null
          reminder_times?: string[] | null
          start_date?: string | null
          total?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          dosage?: string
          end_date?: string | null
          frequency?: string
          id?: string
          instructions?: string | null
          is_active?: boolean | null
          name?: string
          next_dose?: string | null
          refill_date?: string | null
          remaining?: number | null
          reminder_enabled?: boolean | null
          reminder_times?: string[] | null
          start_date?: string | null
          total?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      medicine_batches: {
        Row: {
          batch_number: string
          created_at: string
          expiry_date: string
          id: string
          institution_id: string
          inventory_item_id: string
          inventory_table: string
          is_active: boolean
          manufacture_date: string | null
          manufacturer: string | null
          product_name: string
          qa_checked_at: string | null
          qa_checked_by: string | null
          qa_notes: string | null
          qa_status: string
          quantity_received: number
          quantity_remaining: number
          received_at: string
          received_by: string | null
          supplier_id: string | null
          unit_cost: number
          unit_price: number | null
          updated_at: string
        }
        Insert: {
          batch_number: string
          created_at?: string
          expiry_date: string
          id?: string
          institution_id: string
          inventory_item_id: string
          inventory_table: string
          is_active?: boolean
          manufacture_date?: string | null
          manufacturer?: string | null
          product_name: string
          qa_checked_at?: string | null
          qa_checked_by?: string | null
          qa_notes?: string | null
          qa_status?: string
          quantity_received?: number
          quantity_remaining?: number
          received_at?: string
          received_by?: string | null
          supplier_id?: string | null
          unit_cost?: number
          unit_price?: number | null
          updated_at?: string
        }
        Update: {
          batch_number?: string
          created_at?: string
          expiry_date?: string
          id?: string
          institution_id?: string
          inventory_item_id?: string
          inventory_table?: string
          is_active?: boolean
          manufacture_date?: string | null
          manufacturer?: string | null
          product_name?: string
          qa_checked_at?: string | null
          qa_checked_by?: string | null
          qa_notes?: string | null
          qa_status?: string
          quantity_received?: number
          quantity_remaining?: number
          received_at?: string
          received_by?: string | null
          supplier_id?: string | null
          unit_cost?: number
          unit_price?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "medicine_batches_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medicine_batches_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medicine_batches_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      message_queue: {
        Row: {
          appointment_id: string | null
          attempts: number | null
          channel: string
          created_at: string | null
          delivered_at: string | null
          id: string
          institution_id: string | null
          last_error: string | null
          message_body: string
          patient_id: string | null
          phone_number: string
          provider: string | null
          provider_message_id: string | null
          reference_id: string | null
          reference_type: string | null
          scheduled_for: string | null
          sent_at: string | null
          status: string | null
          template_key: string | null
        }
        Insert: {
          appointment_id?: string | null
          attempts?: number | null
          channel: string
          created_at?: string | null
          delivered_at?: string | null
          id?: string
          institution_id?: string | null
          last_error?: string | null
          message_body: string
          patient_id?: string | null
          phone_number: string
          provider?: string | null
          provider_message_id?: string | null
          reference_id?: string | null
          reference_type?: string | null
          scheduled_for?: string | null
          sent_at?: string | null
          status?: string | null
          template_key?: string | null
        }
        Update: {
          appointment_id?: string | null
          attempts?: number | null
          channel?: string
          created_at?: string | null
          delivered_at?: string | null
          id?: string
          institution_id?: string | null
          last_error?: string | null
          message_body?: string
          patient_id?: string | null
          phone_number?: string
          provider?: string | null
          provider_message_id?: string | null
          reference_id?: string | null
          reference_type?: string | null
          scheduled_for?: string | null
          sent_at?: string | null
          status?: string | null
          template_key?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "message_queue_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_queue_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_queue_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          created_at: string | null
          id: string
          read: boolean | null
          receiver_id: string
          sender_id: string
          updated_at: string | null
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          read?: boolean | null
          receiver_id: string
          sender_id: string
          updated_at?: string | null
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          read?: boolean | null
          receiver_id?: string
          sender_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      mobile_money_payments: {
        Row: {
          amount: number
          completed_at: string | null
          created_at: string
          external_transaction_id: string | null
          failure_reason: string | null
          id: string
          initiated_at: string
          payment_id: string | null
          phone_number: string
          provider: string
          status: string
          transaction_reference: string | null
          webhook_data: Json | null
        }
        Insert: {
          amount: number
          completed_at?: string | null
          created_at?: string
          external_transaction_id?: string | null
          failure_reason?: string | null
          id?: string
          initiated_at?: string
          payment_id?: string | null
          phone_number: string
          provider: string
          status?: string
          transaction_reference?: string | null
          webhook_data?: Json | null
        }
        Update: {
          amount?: number
          completed_at?: string | null
          created_at?: string
          external_transaction_id?: string | null
          failure_reason?: string | null
          id?: string
          initiated_at?: string
          payment_id?: string | null
          phone_number?: string
          provider?: string
          status?: string
          transaction_reference?: string | null
          webhook_data?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "mobile_money_payments_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      no_show_fees: {
        Row: {
          amount: number
          appointment_id: string
          charged_at: string | null
          created_at: string
          currency: string
          id: string
          patient_id: string
          provider_id: string
          reason: string | null
          status: string
          waived_at: string | null
          waived_by: string | null
        }
        Insert: {
          amount?: number
          appointment_id: string
          charged_at?: string | null
          created_at?: string
          currency?: string
          id?: string
          patient_id: string
          provider_id: string
          reason?: string | null
          status?: string
          waived_at?: string | null
          waived_by?: string | null
        }
        Update: {
          amount?: number
          appointment_id?: string
          charged_at?: string | null
          created_at?: string
          currency?: string
          id?: string
          patient_id?: string
          provider_id?: string
          reason?: string | null
          status?: string
          waived_at?: string | null
          waived_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "no_show_fees_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          appointment_reminder_hours: number | null
          appointment_reminders: boolean | null
          created_at: string | null
          email_enabled: boolean | null
          id: string
          lab_result_alerts: boolean | null
          language: string | null
          medication_reminders: boolean | null
          patient_id: string
          preferred_phone: string | null
          push_enabled: boolean | null
          refill_reminders: boolean | null
          second_reminder_hours: number | null
          sms_enabled: boolean | null
          updated_at: string | null
          whatsapp_enabled: boolean | null
        }
        Insert: {
          appointment_reminder_hours?: number | null
          appointment_reminders?: boolean | null
          created_at?: string | null
          email_enabled?: boolean | null
          id?: string
          lab_result_alerts?: boolean | null
          language?: string | null
          medication_reminders?: boolean | null
          patient_id: string
          preferred_phone?: string | null
          push_enabled?: boolean | null
          refill_reminders?: boolean | null
          second_reminder_hours?: number | null
          sms_enabled?: boolean | null
          updated_at?: string | null
          whatsapp_enabled?: boolean | null
        }
        Update: {
          appointment_reminder_hours?: number | null
          appointment_reminders?: boolean | null
          created_at?: string | null
          email_enabled?: boolean | null
          id?: string
          lab_result_alerts?: boolean | null
          language?: string | null
          medication_reminders?: boolean | null
          patient_id?: string
          preferred_phone?: string | null
          push_enabled?: boolean | null
          refill_reminders?: boolean | null
          second_reminder_hours?: number | null
          sms_enabled?: boolean | null
          updated_at?: string | null
          whatsapp_enabled?: boolean | null
        }
        Relationships: []
      }
      notification_settings: {
        Row: {
          appointment_reminders: boolean | null
          created_at: string | null
          email_notifications: boolean | null
          id: string
          message_alerts: boolean | null
          push_notifications: boolean | null
          system_updates: boolean | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          appointment_reminders?: boolean | null
          created_at?: string | null
          email_notifications?: boolean | null
          id?: string
          message_alerts?: boolean | null
          push_notifications?: boolean | null
          system_updates?: boolean | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          appointment_reminders?: boolean | null
          created_at?: string | null
          email_notifications?: boolean | null
          id?: string
          message_alerts?: boolean | null
          push_notifications?: boolean | null
          system_updates?: boolean | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      notification_templates: {
        Row: {
          body: string | null
          code: string
          created_at: string | null
          id: string
          is_active: boolean
          language: string | null
          name: string
          subject: string | null
          type: string
        }
        Insert: {
          body?: string | null
          code: string
          created_at?: string | null
          id?: string
          is_active?: boolean
          language?: string | null
          name: string
          subject?: string | null
          type: string
        }
        Update: {
          body?: string | null
          code?: string
          created_at?: string | null
          id?: string
          is_active?: boolean
          language?: string | null
          name?: string
          subject?: string | null
          type?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          appointment_id: string | null
          created_at: string | null
          id: string
          kind: string
          message: string
          read: boolean | null
          title: string
          type: string
          updated_at: string | null
          user_id: string
          visible_at: string
        }
        Insert: {
          appointment_id?: string | null
          created_at?: string | null
          id?: string
          kind?: string
          message: string
          read?: boolean | null
          title: string
          type: string
          updated_at?: string | null
          user_id: string
          visible_at?: string
        }
        Update: {
          appointment_id?: string | null
          created_at?: string | null
          id?: string
          kind?: string
          message?: string
          read?: boolean | null
          title?: string
          type?: string
          updated_at?: string | null
          user_id?: string
          visible_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      optical_prescriptions: {
        Row: {
          created_at: string
          id: string
          institution_id: string | null
          notes: string | null
          od_axis: number | null
          od_cylinder: number | null
          od_sphere: number | null
          os_axis: number | null
          os_cylinder: number | null
          os_sphere: number | null
          patient_id: string
          pd: number | null
          prescribed_by: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          institution_id?: string | null
          notes?: string | null
          od_axis?: number | null
          od_cylinder?: number | null
          od_sphere?: number | null
          os_axis?: number | null
          os_cylinder?: number | null
          os_sphere?: number | null
          patient_id: string
          pd?: number | null
          prescribed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          institution_id?: string | null
          notes?: string | null
          od_axis?: number | null
          od_cylinder?: number | null
          od_sphere?: number | null
          os_axis?: number | null
          os_cylinder?: number | null
          os_sphere?: number | null
          patient_id?: string
          pd?: number | null
          prescribed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "optical_prescriptions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "optical_prescriptions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "optical_prescriptions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string | null
          id: string
          order_id: string
          product_id: string
          quantity: number
          total_price: number
          unit_price: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          order_id: string
          product_id: string
          quantity: number
          total_price: number
          unit_price: number
        }
        Update: {
          created_at?: string | null
          id?: string
          order_id?: string
          product_id?: string
          quantity?: number
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "marketplace_products"
            referencedColumns: ["id"]
          },
        ]
      }
      order_set_items: {
        Row: {
          created_at: string | null
          details: Json | null
          display_order: number | null
          id: string
          is_optional: boolean | null
          item_name: string
          item_type: string
          order_set_id: string
        }
        Insert: {
          created_at?: string | null
          details?: Json | null
          display_order?: number | null
          id?: string
          is_optional?: boolean | null
          item_name: string
          item_type: string
          order_set_id: string
        }
        Update: {
          created_at?: string | null
          details?: Json | null
          display_order?: number | null
          id?: string
          is_optional?: boolean | null
          item_name?: string
          item_type?: string
          order_set_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_set_items_order_set_id_fkey"
            columns: ["order_set_id"]
            isOneToOne: false
            referencedRelation: "order_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      order_sets: {
        Row: {
          category: string
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          institution_id: string | null
          is_active: boolean | null
          is_system: boolean | null
          name: string
          updated_at: string | null
        }
        Insert: {
          category: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          institution_id?: string | null
          is_active?: boolean | null
          is_system?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          institution_id?: string | null
          is_active?: boolean | null
          is_system?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_sets_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_sets_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_sets_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      orders: {
        Row: {
          actual_delivery_time: string | null
          created_at: string | null
          delivery_address: string
          delivery_instructions: string | null
          delivery_phone: string
          delivery_zone_id: string | null
          estimated_delivery_time: string | null
          id: string
          patient_id: string
          pharmacy_id: string | null
          prescription_id: string | null
          status: string
          status_history: Json
          total_amount: number
          updated_at: string | null
        }
        Insert: {
          actual_delivery_time?: string | null
          created_at?: string | null
          delivery_address: string
          delivery_instructions?: string | null
          delivery_phone: string
          delivery_zone_id?: string | null
          estimated_delivery_time?: string | null
          id?: string
          patient_id: string
          pharmacy_id?: string | null
          prescription_id?: string | null
          status?: string
          status_history?: Json
          total_amount: number
          updated_at?: string | null
        }
        Update: {
          actual_delivery_time?: string | null
          created_at?: string | null
          delivery_address?: string
          delivery_instructions?: string | null
          delivery_phone?: string
          delivery_zone_id?: string | null
          estimated_delivery_time?: string | null
          id?: string
          patient_id?: string
          pharmacy_id?: string | null
          prescription_id?: string | null
          status?: string
          status_history?: Json
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "orders_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "comprehensive_prescriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      ot_anaesthesia_records: {
        Row: {
          admission_id: string | null
          anaesthesia_type: string
          anaesthetist_name: string | null
          checkin_time: string | null
          checkout_time: string | null
          complications: string | null
          consent_signed: boolean | null
          created_at: string | null
          drugs_administered: Json | null
          guardian_name: string | null
          guardian_signature: string | null
          hospital_id: string
          id: string
          intraop_monitoring: Json | null
          is_minor: boolean | null
          notes: string | null
          ot_booking_id: string | null
          patient_id: string
          post_anaesthesia_status: string | null
          pre_op_assessment: string | null
          recovery_vitals: Json | null
          surgery_end_time: string | null
          surgery_start_time: string | null
          updated_at: string | null
        }
        Insert: {
          admission_id?: string | null
          anaesthesia_type: string
          anaesthetist_name?: string | null
          checkin_time?: string | null
          checkout_time?: string | null
          complications?: string | null
          consent_signed?: boolean | null
          created_at?: string | null
          drugs_administered?: Json | null
          guardian_name?: string | null
          guardian_signature?: string | null
          hospital_id: string
          id?: string
          intraop_monitoring?: Json | null
          is_minor?: boolean | null
          notes?: string | null
          ot_booking_id?: string | null
          patient_id: string
          post_anaesthesia_status?: string | null
          pre_op_assessment?: string | null
          recovery_vitals?: Json | null
          surgery_end_time?: string | null
          surgery_start_time?: string | null
          updated_at?: string | null
        }
        Update: {
          admission_id?: string | null
          anaesthesia_type?: string
          anaesthetist_name?: string | null
          checkin_time?: string | null
          checkout_time?: string | null
          complications?: string | null
          consent_signed?: boolean | null
          created_at?: string | null
          drugs_administered?: Json | null
          guardian_name?: string | null
          guardian_signature?: string | null
          hospital_id?: string
          id?: string
          intraop_monitoring?: Json | null
          is_minor?: boolean | null
          notes?: string | null
          ot_booking_id?: string | null
          patient_id?: string
          post_anaesthesia_status?: string | null
          pre_op_assessment?: string | null
          recovery_vitals?: Json | null
          surgery_end_time?: string | null
          surgery_start_time?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ot_anaesthesia_records_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ot_anaesthesia_records_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ot_anaesthesia_records_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      ot_surgeries: {
        Row: {
          anaesthesia_type: string
          anesthetist_id: string | null
          completed_at: string | null
          consent_signed: boolean
          created_at: string
          created_by: string | null
          duration_minutes: number | null
          id: string
          institution_id: string
          notes: string | null
          ot_room: string
          patient_id: string | null
          patient_name: string
          procedure_name: string
          scheduled_date: string
          scheduled_time: string
          started_at: string | null
          status: string
          surgeon_id: string | null
          surgeon_name: string
          updated_at: string
        }
        Insert: {
          anaesthesia_type?: string
          anesthetist_id?: string | null
          completed_at?: string | null
          consent_signed?: boolean
          created_at?: string
          created_by?: string | null
          duration_minutes?: number | null
          id?: string
          institution_id: string
          notes?: string | null
          ot_room?: string
          patient_id?: string | null
          patient_name: string
          procedure_name: string
          scheduled_date?: string
          scheduled_time: string
          started_at?: string | null
          status?: string
          surgeon_id?: string | null
          surgeon_name: string
          updated_at?: string
        }
        Update: {
          anaesthesia_type?: string
          anesthetist_id?: string | null
          completed_at?: string | null
          consent_signed?: boolean
          created_at?: string
          created_by?: string | null
          duration_minutes?: number | null
          id?: string
          institution_id?: string
          notes?: string | null
          ot_room?: string
          patient_id?: string | null
          patient_name?: string
          procedure_name?: string
          scheduled_date?: string
          scheduled_time?: string
          started_at?: string | null
          status?: string
          surgeon_id?: string | null
          surgeon_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ot_surgeries_anesthetist_id_fkey"
            columns: ["anesthetist_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ot_surgeries_anesthetist_id_fkey"
            columns: ["anesthetist_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ot_surgeries_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ot_surgeries_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ot_surgeries_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "ot_surgeries_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ot_surgeries_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ot_surgeries_surgeon_id_fkey"
            columns: ["surgeon_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ot_surgeries_surgeon_id_fkey"
            columns: ["surgeon_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      package_redemptions: {
        Row: {
          amount_paid: number
          expires_at: string | null
          id: string
          institution_id: string
          package_id: string | null
          patient_id: string
          purchased_at: string
          status: string
          surgery_package_id: string | null
          visits_total: number
          visits_used: number
        }
        Insert: {
          amount_paid: number
          expires_at?: string | null
          id?: string
          institution_id: string
          package_id?: string | null
          patient_id: string
          purchased_at?: string
          status?: string
          surgery_package_id?: string | null
          visits_total?: number
          visits_used?: number
        }
        Update: {
          amount_paid?: number
          expires_at?: string | null
          id?: string
          institution_id?: string
          package_id?: string | null
          patient_id?: string
          purchased_at?: string
          status?: string
          surgery_package_id?: string | null
          visits_total?: number
          visits_used?: number
        }
        Relationships: [
          {
            foreignKeyName: "package_redemptions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_redemptions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_redemptions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "package_redemptions_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "visit_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_redemptions_surgery_package_id_fkey"
            columns: ["surgery_package_id"]
            isOneToOne: false
            referencedRelation: "surgery_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      password_policies: {
        Row: {
          created_at: string | null
          expiry_days: number | null
          hospital_id: string | null
          id: string
          is_global: boolean | null
          lockout_duration_minutes: number | null
          max_failed_attempts: number | null
          min_length: number | null
          require_numbers: boolean | null
          require_special_chars: boolean | null
          require_uppercase: boolean | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          expiry_days?: number | null
          hospital_id?: string | null
          id?: string
          is_global?: boolean | null
          lockout_duration_minutes?: number | null
          max_failed_attempts?: number | null
          min_length?: number | null
          require_numbers?: boolean | null
          require_special_chars?: boolean | null
          require_uppercase?: boolean | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          expiry_days?: number | null
          hospital_id?: string | null
          id?: string
          is_global?: boolean | null
          lockout_duration_minutes?: number | null
          max_failed_attempts?: number | null
          min_length?: number | null
          require_numbers?: boolean | null
          require_special_chars?: boolean | null
          require_uppercase?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "password_policies_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_policies_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_policies_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      pathologist_reviews: {
        Row: {
          clinical_significance: string | null
          created_at: string | null
          findings: string | null
          id: string
          institution_id: string
          is_critical: boolean | null
          lab_result_id: string | null
          lab_tech_id: string | null
          lab_tech_name: string | null
          pathologist_id: string | null
          pathologist_name: string | null
          patient_name: string
          reference_range: string | null
          released_at: string | null
          result_value: string | null
          reviewed_at: string | null
          status: string
          test_name: string
          updated_at: string | null
        }
        Insert: {
          clinical_significance?: string | null
          created_at?: string | null
          findings?: string | null
          id?: string
          institution_id: string
          is_critical?: boolean | null
          lab_result_id?: string | null
          lab_tech_id?: string | null
          lab_tech_name?: string | null
          pathologist_id?: string | null
          pathologist_name?: string | null
          patient_name: string
          reference_range?: string | null
          released_at?: string | null
          result_value?: string | null
          reviewed_at?: string | null
          status?: string
          test_name: string
          updated_at?: string | null
        }
        Update: {
          clinical_significance?: string | null
          created_at?: string | null
          findings?: string | null
          id?: string
          institution_id?: string
          is_critical?: boolean | null
          lab_result_id?: string | null
          lab_tech_id?: string | null
          lab_tech_name?: string | null
          pathologist_id?: string | null
          pathologist_name?: string | null
          patient_name?: string
          reference_range?: string | null
          released_at?: string | null
          result_value?: string | null
          reviewed_at?: string | null
          status?: string
          test_name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pathologist_reviews_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pathologist_reviews_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pathologist_reviews_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "pathologist_reviews_pathologist_fk"
            columns: ["pathologist_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pathologist_reviews_pathologist_fk"
            columns: ["pathologist_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_access_audit: {
        Row: {
          access_type: string
          accessed_at: string
          accessor_id: string
          created_at: string
          expires_at: string | null
          id: string
          patient_id: string
          reason: string | null
          revoked_at: string | null
          revoked_by: string | null
          search_term: string | null
        }
        Insert: {
          access_type: string
          accessed_at?: string
          accessor_id: string
          created_at?: string
          expires_at?: string | null
          id?: string
          patient_id: string
          reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          search_term?: string | null
        }
        Update: {
          access_type?: string
          accessed_at?: string
          accessor_id?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          patient_id?: string
          reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          search_term?: string | null
        }
        Relationships: []
      }
      patient_allergies: {
        Row: {
          allergen_name: string
          allergen_type: string
          created_at: string | null
          id: string
          is_active: boolean | null
          notes: string | null
          patient_id: string
          reaction: string | null
          reported_at: string | null
          reported_by: string | null
          severity: string
        }
        Insert: {
          allergen_name: string
          allergen_type?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          notes?: string | null
          patient_id: string
          reaction?: string | null
          reported_at?: string | null
          reported_by?: string | null
          severity?: string
        }
        Update: {
          allergen_name?: string
          allergen_type?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          notes?: string | null
          patient_id?: string
          reaction?: string | null
          reported_at?: string | null
          reported_by?: string | null
          severity?: string
        }
        Relationships: []
      }
      patient_capacity: {
        Row: {
          available_slots: number | null
          created_at: string | null
          current_load: number | null
          date: string
          department_id: string | null
          id: string
          institution_id: string | null
          max_capacity: number
          overbooking_allowed: boolean | null
          overbooking_threshold: number | null
          updated_at: string | null
        }
        Insert: {
          available_slots?: number | null
          created_at?: string | null
          current_load?: number | null
          date: string
          department_id?: string | null
          id?: string
          institution_id?: string | null
          max_capacity: number
          overbooking_allowed?: boolean | null
          overbooking_threshold?: number | null
          updated_at?: string | null
        }
        Update: {
          available_slots?: number | null
          created_at?: string | null
          current_load?: number | null
          date?: string
          department_id?: string | null
          id?: string
          institution_id?: string | null
          max_capacity?: number
          overbooking_allowed?: boolean | null
          overbooking_threshold?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_capacity_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_capacity_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_capacity_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_capacity_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      patient_conditions: {
        Row: {
          condition_name: string
          condition_type: string
          created_at: string | null
          diagnosed_by: string | null
          diagnosis_date: string
          id: string
          notes: string | null
          patient_id: string
          severity: string | null
          status: string | null
          treatment_plan: string | null
          updated_at: string | null
        }
        Insert: {
          condition_name: string
          condition_type: string
          created_at?: string | null
          diagnosed_by?: string | null
          diagnosis_date?: string
          id?: string
          notes?: string | null
          patient_id: string
          severity?: string | null
          status?: string | null
          treatment_plan?: string | null
          updated_at?: string | null
        }
        Update: {
          condition_name?: string
          condition_type?: string
          created_at?: string | null
          diagnosed_by?: string | null
          diagnosis_date?: string
          id?: string
          notes?: string | null
          patient_id?: string
          severity?: string | null
          status?: string | null
          treatment_plan?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      patient_dependents: {
        Row: {
          created_at: string | null
          date_of_birth: string | null
          first_name: string
          gender: string | null
          guardian_id: string
          id: string
          is_active: boolean | null
          last_name: string
          linked_patient_id: string | null
          national_id: string | null
          notes: string | null
          relationship: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          date_of_birth?: string | null
          first_name: string
          gender?: string | null
          guardian_id: string
          id?: string
          is_active?: boolean | null
          last_name: string
          linked_patient_id?: string | null
          national_id?: string | null
          notes?: string | null
          relationship?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          date_of_birth?: string | null
          first_name?: string
          gender?: string | null
          guardian_id?: string
          id?: string
          is_active?: boolean | null
          last_name?: string
          linked_patient_id?: string | null
          national_id?: string | null
          notes?: string | null
          relationship?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      patient_doc_folders: {
        Row: {
          created_at: string | null
          created_by: string | null
          folder_name: string
          folder_type: string | null
          id: string
          patient_id: string
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          folder_name: string
          folder_type?: string | null
          id?: string
          patient_id: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          folder_name?: string
          folder_type?: string | null
          id?: string
          patient_id?: string
        }
        Relationships: []
      }
      patient_feedback: {
        Row: {
          cleanliness_rating: number | null
          comments: string | null
          created_at: string | null
          department: string | null
          hospital_id: string | null
          id: string
          is_anonymous: boolean | null
          patient_id: string
          provider_id: string | null
          rating: number | null
          responded_at: string | null
          responded_by: string | null
          response: string | null
          staff_rating: number | null
          status: string | null
          suggestions: string | null
          visit_type: string | null
          wait_time_rating: number | null
        }
        Insert: {
          cleanliness_rating?: number | null
          comments?: string | null
          created_at?: string | null
          department?: string | null
          hospital_id?: string | null
          id?: string
          is_anonymous?: boolean | null
          patient_id: string
          provider_id?: string | null
          rating?: number | null
          responded_at?: string | null
          responded_by?: string | null
          response?: string | null
          staff_rating?: number | null
          status?: string | null
          suggestions?: string | null
          visit_type?: string | null
          wait_time_rating?: number | null
        }
        Update: {
          cleanliness_rating?: number | null
          comments?: string | null
          created_at?: string | null
          department?: string | null
          hospital_id?: string | null
          id?: string
          is_anonymous?: boolean | null
          patient_id?: string
          provider_id?: string | null
          rating?: number | null
          responded_at?: string | null
          responded_by?: string | null
          response?: string | null
          staff_rating?: number | null
          status?: string | null
          suggestions?: string | null
          visit_type?: string | null
          wait_time_rating?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_feedback_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_feedback_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_feedback_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      patient_flow_stages: {
        Row: {
          auto_proceed: boolean | null
          created_at: string | null
          estimated_duration_minutes: number | null
          id: string
          institution_id: string | null
          required_roles: Json | null
          skip_allowed: boolean | null
          stage_name: string
          stage_order: number
          stage_type: string
          updated_at: string | null
        }
        Insert: {
          auto_proceed?: boolean | null
          created_at?: string | null
          estimated_duration_minutes?: number | null
          id?: string
          institution_id?: string | null
          required_roles?: Json | null
          skip_allowed?: boolean | null
          stage_name: string
          stage_order: number
          stage_type: string
          updated_at?: string | null
        }
        Update: {
          auto_proceed?: boolean | null
          created_at?: string | null
          estimated_duration_minutes?: number | null
          id?: string
          institution_id?: string | null
          required_roles?: Json | null
          skip_allowed?: boolean | null
          stage_name?: string
          stage_order?: number
          stage_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_flow_stages_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_flow_stages_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_flow_stages_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      patient_flow_tracking: {
        Row: {
          appointment_id: string | null
          completed_at: string | null
          created_at: string | null
          current_stage_id: string | null
          current_stage_started_at: string | null
          id: string
          institution_id: string | null
          notes: string | null
          patient_id: string
          previous_stage_id: string | null
          started_at: string | null
          status: string | null
          total_service_time_minutes: number | null
          total_wait_time_minutes: number | null
          updated_at: string | null
        }
        Insert: {
          appointment_id?: string | null
          completed_at?: string | null
          created_at?: string | null
          current_stage_id?: string | null
          current_stage_started_at?: string | null
          id?: string
          institution_id?: string | null
          notes?: string | null
          patient_id: string
          previous_stage_id?: string | null
          started_at?: string | null
          status?: string | null
          total_service_time_minutes?: number | null
          total_wait_time_minutes?: number | null
          updated_at?: string | null
        }
        Update: {
          appointment_id?: string | null
          completed_at?: string | null
          created_at?: string | null
          current_stage_id?: string | null
          current_stage_started_at?: string | null
          id?: string
          institution_id?: string | null
          notes?: string | null
          patient_id?: string
          previous_stage_id?: string | null
          started_at?: string | null
          status?: string | null
          total_service_time_minutes?: number | null
          total_wait_time_minutes?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_flow_tracking_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_flow_tracking_current_stage_id_fkey"
            columns: ["current_stage_id"]
            isOneToOne: false
            referencedRelation: "patient_flow_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_flow_tracking_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_flow_tracking_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_flow_tracking_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "patient_flow_tracking_previous_stage_id_fkey"
            columns: ["previous_stage_id"]
            isOneToOne: false
            referencedRelation: "patient_flow_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_flow_transitions: {
        Row: {
          duration_seconds: number | null
          flow_tracking_id: string
          from_stage_id: string | null
          id: string
          notes: string | null
          skip_reason: string | null
          to_stage_id: string | null
          transitioned_at: string | null
          transitioned_by: string | null
        }
        Insert: {
          duration_seconds?: number | null
          flow_tracking_id: string
          from_stage_id?: string | null
          id?: string
          notes?: string | null
          skip_reason?: string | null
          to_stage_id?: string | null
          transitioned_at?: string | null
          transitioned_by?: string | null
        }
        Update: {
          duration_seconds?: number | null
          flow_tracking_id?: string
          from_stage_id?: string | null
          id?: string
          notes?: string | null
          skip_reason?: string | null
          to_stage_id?: string | null
          transitioned_at?: string | null
          transitioned_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_flow_transitions_flow_tracking_id_fkey"
            columns: ["flow_tracking_id"]
            isOneToOne: false
            referencedRelation: "patient_flow_tracking"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_flow_transitions_from_stage_id_fkey"
            columns: ["from_stage_id"]
            isOneToOne: false
            referencedRelation: "patient_flow_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_flow_transitions_to_stage_id_fkey"
            columns: ["to_stage_id"]
            isOneToOne: false
            referencedRelation: "patient_flow_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_institution_links: {
        Row: {
          created_at: string
          enrolled_at: string
          enrolled_by: string | null
          id: string
          institution_id: string
          notes: string | null
          patient_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          enrolled_at?: string
          enrolled_by?: string | null
          id?: string
          institution_id: string
          notes?: string | null
          patient_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          enrolled_at?: string
          enrolled_by?: string | null
          id?: string
          institution_id?: string
          notes?: string | null
          patient_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "patient_institution_links_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_institution_links_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_institution_links_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      patient_insurance: {
        Row: {
          created_at: string | null
          effective_date: string
          expiry_date: string | null
          group_number: string | null
          id: string
          is_primary: boolean | null
          member_id: string | null
          patient_id: string
          plan_id: string
          policy_number: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          effective_date: string
          expiry_date?: string | null
          group_number?: string | null
          id?: string
          is_primary?: boolean | null
          member_id?: string | null
          patient_id: string
          plan_id: string
          policy_number: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          effective_date?: string
          expiry_date?: string | null
          group_number?: string | null
          id?: string
          is_primary?: boolean | null
          member_id?: string | null
          patient_id?: string
          plan_id?: string
          policy_number?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_insurance_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "insurance_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_merges: {
        Row: {
          created_at: string | null
          duplicate_id: string
          id: string
          merged_by: string | null
          reason: string | null
          survivor_id: string
          tables_moved: Json | null
        }
        Insert: {
          created_at?: string | null
          duplicate_id: string
          id?: string
          merged_by?: string | null
          reason?: string | null
          survivor_id: string
          tables_moved?: Json | null
        }
        Update: {
          created_at?: string | null
          duplicate_id?: string
          id?: string
          merged_by?: string | null
          reason?: string | null
          survivor_id?: string
          tables_moved?: Json | null
        }
        Relationships: []
      }
      patient_queue: {
        Row: {
          check_in_time: string | null
          created_at: string | null
          estimated_duration: number | null
          id: string
          notes: string | null
          patient_id: string
          priority: number | null
          provider_id: string
          status: string
        }
        Insert: {
          check_in_time?: string | null
          created_at?: string | null
          estimated_duration?: number | null
          id?: string
          notes?: string | null
          patient_id: string
          priority?: number | null
          provider_id: string
          status: string
        }
        Update: {
          check_in_time?: string | null
          created_at?: string | null
          estimated_duration?: number | null
          id?: string
          notes?: string | null
          patient_id?: string
          priority?: number | null
          provider_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "patient_queue_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_queue_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_queue_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_queue_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_triage_sessions: {
        Row: {
          appointment_id: string | null
          chief_complaint: string
          created_at: string
          duration: string | null
          emergency_event_id: string | null
          extra_notes: string | null
          id: string
          model: string | null
          patient_id: string
          reasoning: string | null
          recommended_action: string | null
          recommended_specialty: string | null
          red_flags: string[]
          severity: number | null
          status: string
          symptoms: string[]
          updated_at: string
          urgency: Database["public"]["Enums"]["triage_urgency"]
        }
        Insert: {
          appointment_id?: string | null
          chief_complaint: string
          created_at?: string
          duration?: string | null
          emergency_event_id?: string | null
          extra_notes?: string | null
          id?: string
          model?: string | null
          patient_id: string
          reasoning?: string | null
          recommended_action?: string | null
          recommended_specialty?: string | null
          red_flags?: string[]
          severity?: number | null
          status?: string
          symptoms?: string[]
          updated_at?: string
          urgency?: Database["public"]["Enums"]["triage_urgency"]
        }
        Update: {
          appointment_id?: string | null
          chief_complaint?: string
          created_at?: string
          duration?: string | null
          emergency_event_id?: string | null
          extra_notes?: string | null
          id?: string
          model?: string | null
          patient_id?: string
          reasoning?: string | null
          recommended_action?: string | null
          recommended_specialty?: string | null
          red_flags?: string[]
          severity?: number | null
          status?: string
          symptoms?: string[]
          updated_at?: string
          urgency?: Database["public"]["Enums"]["triage_urgency"]
        }
        Relationships: [
          {
            foreignKeyName: "patient_triage_sessions_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_triage_sessions_emergency_event_id_fkey"
            columns: ["emergency_event_id"]
            isOneToOne: false
            referencedRelation: "emergency_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_triage_sessions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_triage_sessions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      paye_calculations: {
        Row: {
          calculated_at: string | null
          calculated_by: string | null
          calculation_month: string
          created_at: string | null
          employee_id: string
          engine: string
          gross_income: number
          id: string
          institution_id: string
          slab_applied: Json | null
          tax_exempt_amount: number
          taxable_income: number
          total_paye_tax: number
        }
        Insert: {
          calculated_at?: string | null
          calculated_by?: string | null
          calculation_month: string
          created_at?: string | null
          employee_id: string
          engine?: string
          gross_income: number
          id?: string
          institution_id: string
          slab_applied?: Json | null
          tax_exempt_amount?: number
          taxable_income: number
          total_paye_tax: number
        }
        Update: {
          calculated_at?: string | null
          calculated_by?: string | null
          calculation_month?: string
          created_at?: string | null
          employee_id?: string
          engine?: string
          gross_income?: number
          id?: string
          institution_id?: string
          slab_applied?: Json | null
          tax_exempt_amount?: number
          taxable_income?: number
          total_paye_tax?: number
        }
        Relationships: [
          {
            foreignKeyName: "paye_calculations_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paye_calculations_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paye_calculations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paye_calculations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paye_calculations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      paye_tax_slabs: {
        Row: {
          created_at: string | null
          description: string | null
          effective_from: string
          effective_to: string | null
          fixed_amount: number
          id: string
          institution_id: string | null
          is_active: boolean
          max_income: number | null
          min_income: number
          plus_percentage_above_min: number
          slab_name: string
          tax_rate_percentage: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          effective_from: string
          effective_to?: string | null
          fixed_amount?: number
          id?: string
          institution_id?: string | null
          is_active?: boolean
          max_income?: number | null
          min_income: number
          plus_percentage_above_min?: number
          slab_name: string
          tax_rate_percentage: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          effective_from?: string
          effective_to?: string | null
          fixed_amount?: number
          id?: string
          institution_id?: string | null
          is_active?: boolean
          max_income?: number | null
          min_income?: number
          plus_percentage_above_min?: number
          slab_name?: string
          tax_rate_percentage?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "paye_tax_slabs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paye_tax_slabs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paye_tax_slabs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      payment_splits: {
        Row: {
          amount: number
          created_at: string
          id: string
          payment_id: string
          percentage: number
          processed_at: string | null
          recipient_id: string
          recipient_type: string
          status: string
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          payment_id: string
          percentage: number
          processed_at?: string | null
          recipient_id: string
          recipient_type: string
          status?: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          payment_id?: string
          percentage?: number
          processed_at?: string | null
          recipient_id?: string
          recipient_type?: string
          status?: string
        }
        Relationships: []
      }
      payment_transactions: {
        Row: {
          amount: number
          approved_by: string | null
          created_at: string | null
          created_by: string | null
          currency: string
          description: string | null
          id: string
          institution_id: string
          payment_method: string | null
          reference_number: string | null
          related_account_id: string | null
          related_journal_entry_id: string | null
          status: string | null
          transaction_date: string
          transaction_number: string
          transaction_type: string
          updated_at: string | null
        }
        Insert: {
          amount: number
          approved_by?: string | null
          created_at?: string | null
          created_by?: string | null
          currency?: string
          description?: string | null
          id?: string
          institution_id: string
          payment_method?: string | null
          reference_number?: string | null
          related_account_id?: string | null
          related_journal_entry_id?: string | null
          status?: string | null
          transaction_date?: string
          transaction_number: string
          transaction_type: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          approved_by?: string | null
          created_at?: string | null
          created_by?: string | null
          currency?: string
          description?: string | null
          id?: string
          institution_id?: string
          payment_method?: string | null
          reference_number?: string | null
          related_account_id?: string | null
          related_journal_entry_id?: string | null
          status?: string | null
          transaction_date?: string
          transaction_number?: string
          transaction_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_transactions_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "payment_transactions_related_account_id_fkey"
            columns: ["related_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_related_journal_entry_id_fkey"
            columns: ["related_journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string | null
          currency: string | null
          error_message: string | null
          external_payment_id: string | null
          failed_at: string | null
          id: string
          idempotency_key: string | null
          invoice_number: string | null
          metadata: Json | null
          patient_id: string
          payment_date: string | null
          payment_method: string | null
          payment_url: string | null
          provider_id: string
          refund_amount: number | null
          refund_reason: string | null
          service_id: string | null
          status: string
          status_history: Json | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          currency?: string | null
          error_message?: string | null
          external_payment_id?: string | null
          failed_at?: string | null
          id?: string
          idempotency_key?: string | null
          invoice_number?: string | null
          metadata?: Json | null
          patient_id: string
          payment_date?: string | null
          payment_method?: string | null
          payment_url?: string | null
          provider_id: string
          refund_amount?: number | null
          refund_reason?: string | null
          service_id?: string | null
          status?: string
          status_history?: Json | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          currency?: string | null
          error_message?: string | null
          external_payment_id?: string | null
          failed_at?: string | null
          id?: string
          idempotency_key?: string | null
          invoice_number?: string | null
          metadata?: Json | null
          patient_id?: string
          payment_date?: string | null
          payment_method?: string | null
          payment_url?: string | null
          provider_id?: string
          refund_amount?: number | null
          refund_reason?: string | null
          service_id?: string | null
          status?: string
          status_history?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "healthcare_services"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll: {
        Row: {
          allowances: number
          bank_account_id: string | null
          basic_salary: number
          bonuses: number
          created_at: string | null
          deductions: number
          employee_id: string
          gross_pay: number
          id: string
          institution_id: string
          net_pay: number
          notes: string | null
          other_deductions: number
          overtime_pay: number
          paid_at: string | null
          pay_currency: string | null
          payment_method: string | null
          payroll_period_id: string
          pension_deduction: number
          processed_at: string | null
          processed_by: string | null
          social_security_deduction: number
          status: string | null
          tax_deduction: number
          updated_at: string | null
        }
        Insert: {
          allowances?: number
          bank_account_id?: string | null
          basic_salary: number
          bonuses?: number
          created_at?: string | null
          deductions?: number
          employee_id: string
          gross_pay: number
          id?: string
          institution_id: string
          net_pay: number
          notes?: string | null
          other_deductions?: number
          overtime_pay?: number
          paid_at?: string | null
          pay_currency?: string | null
          payment_method?: string | null
          payroll_period_id: string
          pension_deduction?: number
          processed_at?: string | null
          processed_by?: string | null
          social_security_deduction?: number
          status?: string | null
          tax_deduction?: number
          updated_at?: string | null
        }
        Update: {
          allowances?: number
          bank_account_id?: string | null
          basic_salary?: number
          bonuses?: number
          created_at?: string | null
          deductions?: number
          employee_id?: string
          gross_pay?: number
          id?: string
          institution_id?: string
          net_pay?: number
          notes?: string | null
          other_deductions?: number
          overtime_pay?: number
          paid_at?: string | null
          pay_currency?: string | null
          payment_method?: string | null
          payroll_period_id?: string
          pension_deduction?: number
          processed_at?: string | null
          processed_by?: string | null
          social_security_deduction?: number
          status?: string | null
          tax_deduction?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payroll_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "payroll_payroll_period_id_fkey"
            columns: ["payroll_period_id"]
            isOneToOne: false
            referencedRelation: "payroll_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_processed_by_fkey"
            columns: ["processed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_processed_by_fkey"
            columns: ["processed_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_items: {
        Row: {
          amount: number
          created_at: string | null
          description: string | null
          id: string
          is_taxable: boolean | null
          item_code: string | null
          item_name: string
          item_type: string
          payroll_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          description?: string | null
          id?: string
          is_taxable?: boolean | null
          item_code?: string | null
          item_name: string
          item_type: string
          payroll_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          description?: string | null
          id?: string
          is_taxable?: boolean | null
          item_code?: string | null
          item_name?: string
          item_type?: string
          payroll_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payroll_items_payroll_id_fkey"
            columns: ["payroll_id"]
            isOneToOne: false
            referencedRelation: "payroll"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_periods: {
        Row: {
          created_at: string | null
          end_date: string
          id: string
          institution_id: string
          pay_date: string
          period_name: string
          start_date: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          end_date: string
          id?: string
          institution_id: string
          pay_date: string
          period_name: string
          start_date: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          end_date?: string
          id?: string
          institution_id?: string
          pay_date?: string
          period_name?: string
          start_date?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payroll_periods_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_periods_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_periods_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      payroll_records: {
        Row: {
          allowances: number | null
          basic_salary: number
          created_at: string
          created_by: string | null
          currency: string | null
          deductions: number | null
          id: string
          institution_id: string
          net_salary: number
          notes: string | null
          overtime_pay: number | null
          paid_at: string | null
          period_end: string
          period_start: string
          staff_id: string
          status: string
          tax: number | null
          updated_at: string
        }
        Insert: {
          allowances?: number | null
          basic_salary?: number
          created_at?: string
          created_by?: string | null
          currency?: string | null
          deductions?: number | null
          id?: string
          institution_id: string
          net_salary?: number
          notes?: string | null
          overtime_pay?: number | null
          paid_at?: string | null
          period_end: string
          period_start: string
          staff_id: string
          status?: string
          tax?: number | null
          updated_at?: string
        }
        Update: {
          allowances?: number | null
          basic_salary?: number
          created_at?: string
          created_by?: string | null
          currency?: string | null
          deductions?: number | null
          id?: string
          institution_id?: string
          net_salary?: number
          notes?: string | null
          overtime_pay?: number | null
          paid_at?: string | null
          period_end?: string
          period_start?: string
          staff_id?: string
          status?: string
          tax?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payroll_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_records_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      performance_criteria: {
        Row: {
          created_at: string | null
          criteria_code: string
          criteria_name: string
          description: string | null
          id: string
          institution_id: string
          is_active: boolean | null
          updated_at: string | null
          weight: number
        }
        Insert: {
          created_at?: string | null
          criteria_code: string
          criteria_name: string
          description?: string | null
          id?: string
          institution_id: string
          is_active?: boolean | null
          updated_at?: string | null
          weight?: number
        }
        Update: {
          created_at?: string | null
          criteria_code?: string
          criteria_name?: string
          description?: string | null
          id?: string
          institution_id?: string
          is_active?: boolean | null
          updated_at?: string | null
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "performance_criteria_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "performance_criteria_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "performance_criteria_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      performance_reviews: {
        Row: {
          areas_for_improvement: string | null
          comments: string | null
          created_at: string | null
          employee_id: string
          goals: string | null
          id: string
          institution_id: string
          overall_rating: number | null
          review_date: string | null
          review_period_end: string
          review_period_start: string
          reviewer_id: string | null
          status: string | null
          strengths: string | null
          updated_at: string | null
        }
        Insert: {
          areas_for_improvement?: string | null
          comments?: string | null
          created_at?: string | null
          employee_id: string
          goals?: string | null
          id?: string
          institution_id: string
          overall_rating?: number | null
          review_date?: string | null
          review_period_end: string
          review_period_start: string
          reviewer_id?: string | null
          status?: string | null
          strengths?: string | null
          updated_at?: string | null
        }
        Update: {
          areas_for_improvement?: string | null
          comments?: string | null
          created_at?: string | null
          employee_id?: string
          goals?: string | null
          id?: string
          institution_id?: string
          overall_rating?: number | null
          review_date?: string | null
          review_period_end?: string
          review_period_start?: string
          reviewer_id?: string | null
          status?: string | null
          strengths?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "performance_reviews_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "performance_reviews_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "performance_reviews_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "performance_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "performance_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      performance_scores: {
        Row: {
          comments: string | null
          created_at: string | null
          criteria_id: string
          id: string
          performance_review_id: string
          score: number
        }
        Insert: {
          comments?: string | null
          created_at?: string | null
          criteria_id: string
          id?: string
          performance_review_id: string
          score: number
        }
        Update: {
          comments?: string | null
          created_at?: string | null
          criteria_id?: string
          id?: string
          performance_review_id?: string
          score?: number
        }
        Relationships: [
          {
            foreignKeyName: "performance_scores_criteria_id_fkey"
            columns: ["criteria_id"]
            isOneToOne: false
            referencedRelation: "performance_criteria"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "performance_scores_performance_review_id_fkey"
            columns: ["performance_review_id"]
            isOneToOne: false
            referencedRelation: "performance_reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      pharmacy_customers: {
        Row: {
          created_at: string
          email: string | null
          id: string
          insurance_number: string | null
          insurance_provider: string | null
          last_visit_at: string | null
          name: string
          notes: string | null
          patient_id: string | null
          pharmacy_id: string
          phone: string | null
          total_purchases: number
          updated_at: string
          visit_count: number
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          insurance_number?: string | null
          insurance_provider?: string | null
          last_visit_at?: string | null
          name: string
          notes?: string | null
          patient_id?: string | null
          pharmacy_id: string
          phone?: string | null
          total_purchases?: number
          updated_at?: string
          visit_count?: number
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          insurance_number?: string | null
          insurance_provider?: string | null
          last_visit_at?: string | null
          name?: string
          notes?: string | null
          patient_id?: string | null
          pharmacy_id?: string
          phone?: string | null
          total_purchases?: number
          updated_at?: string
          visit_count?: number
        }
        Relationships: []
      }
      pharmacy_delivery: {
        Row: {
          actual_delivery_time: string | null
          created_at: string | null
          delivery_address: string
          delivery_fee: number | null
          delivery_instructions: string | null
          delivery_phone: string
          driver_id: string | null
          id: string
          order_id: string
          scheduled_delivery_time: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          actual_delivery_time?: string | null
          created_at?: string | null
          delivery_address: string
          delivery_fee?: number | null
          delivery_instructions?: string | null
          delivery_phone: string
          driver_id?: string | null
          id?: string
          order_id: string
          scheduled_delivery_time?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          actual_delivery_time?: string | null
          created_at?: string | null
          delivery_address?: string
          delivery_fee?: number | null
          delivery_instructions?: string | null
          delivery_phone?: string
          driver_id?: string | null
          id?: string
          order_id?: string
          scheduled_delivery_time?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_delivery_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "pharmacy_sales"
            referencedColumns: ["id"]
          },
        ]
      }
      pharmacy_hours: {
        Row: {
          close_time: string
          created_at: string
          day_of_week: number
          id: string
          is_24_hours: boolean
          is_closed: boolean
          open_time: string
          pharmacy_id: string
        }
        Insert: {
          close_time: string
          created_at?: string
          day_of_week: number
          id?: string
          is_24_hours?: boolean
          is_closed?: boolean
          open_time: string
          pharmacy_id: string
        }
        Update: {
          close_time?: string
          created_at?: string
          day_of_week?: number
          id?: string
          is_24_hours?: boolean
          is_closed?: boolean
          open_time?: string
          pharmacy_id?: string
        }
        Relationships: []
      }
      pharmacy_inventory: {
        Row: {
          barcode: string | null
          batch_number: string | null
          category: string
          cost_price: number | null
          created_at: string | null
          description: string | null
          expiry_date: string | null
          id: string
          manufacturer: string | null
          pharmacy_id: string
          product_code: string
          product_name: string
          quantity: number
          reorder_level: number
          supplier_id: string | null
          tax_template_id: string | null
          unit_price: number
          updated_at: string | null
        }
        Insert: {
          barcode?: string | null
          batch_number?: string | null
          category: string
          cost_price?: number | null
          created_at?: string | null
          description?: string | null
          expiry_date?: string | null
          id?: string
          manufacturer?: string | null
          pharmacy_id: string
          product_code: string
          product_name: string
          quantity?: number
          reorder_level?: number
          supplier_id?: string | null
          tax_template_id?: string | null
          unit_price: number
          updated_at?: string | null
        }
        Update: {
          barcode?: string | null
          batch_number?: string | null
          category?: string
          cost_price?: number | null
          created_at?: string | null
          description?: string | null
          expiry_date?: string | null
          id?: string
          manufacturer?: string | null
          pharmacy_id?: string
          product_code?: string
          product_name?: string
          quantity?: number
          reorder_level?: number
          supplier_id?: string | null
          tax_template_id?: string | null
          unit_price?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_inventory_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_inventory_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_inventory_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "pharmacy_inventory_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "pharmacy_suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_inventory_tax_template_id_fkey"
            columns: ["tax_template_id"]
            isOneToOne: false
            referencedRelation: "tax_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      pharmacy_order_items: {
        Row: {
          batch_number: string | null
          expiry_date: string | null
          id: string
          inventory_id: string
          notes: string | null
          order_id: string
          quantity_ordered: number
          quantity_received: number | null
          total_cost: number
          unit_cost: number
        }
        Insert: {
          batch_number?: string | null
          expiry_date?: string | null
          id?: string
          inventory_id: string
          notes?: string | null
          order_id: string
          quantity_ordered: number
          quantity_received?: number | null
          total_cost: number
          unit_cost: number
        }
        Update: {
          batch_number?: string | null
          expiry_date?: string | null
          id?: string
          inventory_id?: string
          notes?: string | null
          order_id?: string
          quantity_ordered?: number
          quantity_received?: number | null
          total_cost?: number
          unit_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_order_items_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "pharmacy_inventory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "pharmacy_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      pharmacy_orders: {
        Row: {
          expected_delivery_date: string | null
          id: string
          notes: string | null
          order_number: string
          order_type: string
          ordered_at: string | null
          ordered_by: string
          pharmacy_id: string
          received_at: string | null
          status: string | null
          supplier_id: string | null
          total_amount: number
        }
        Insert: {
          expected_delivery_date?: string | null
          id?: string
          notes?: string | null
          order_number: string
          order_type: string
          ordered_at?: string | null
          ordered_by: string
          pharmacy_id: string
          received_at?: string | null
          status?: string | null
          supplier_id?: string | null
          total_amount?: number
        }
        Update: {
          expected_delivery_date?: string | null
          id?: string
          notes?: string | null
          order_number?: string
          order_type?: string
          ordered_at?: string | null
          ordered_by?: string
          pharmacy_id?: string
          received_at?: string | null
          status?: string | null
          supplier_id?: string | null
          total_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_orders_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_orders_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_orders_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      pharmacy_prescriptions: {
        Row: {
          created_at: string | null
          doctor_id: string
          filled_at: string | null
          filled_by: string | null
          id: string
          institution_id: string | null
          medications: Json
          notes: string | null
          patient_id: string
          pharmacy_id: string | null
          prescription_number: string
          status: string | null
          updated_at: string | null
          valid_until: string
        }
        Insert: {
          created_at?: string | null
          doctor_id: string
          filled_at?: string | null
          filled_by?: string | null
          id?: string
          institution_id?: string | null
          medications: Json
          notes?: string | null
          patient_id: string
          pharmacy_id?: string | null
          prescription_number: string
          status?: string | null
          updated_at?: string | null
          valid_until: string
        }
        Update: {
          created_at?: string | null
          doctor_id?: string
          filled_at?: string | null
          filled_by?: string | null
          id?: string
          institution_id?: string | null
          medications?: Json
          notes?: string | null
          patient_id?: string
          pharmacy_id?: string | null
          prescription_number?: string
          status?: string | null
          updated_at?: string | null
          valid_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_prescriptions_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_prescriptions_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_prescriptions_filled_by_fkey"
            columns: ["filled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_prescriptions_filled_by_fkey"
            columns: ["filled_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_prescriptions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_prescriptions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_prescriptions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "pharmacy_prescriptions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_prescriptions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_prescriptions_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_prescriptions_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_prescriptions_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      pharmacy_roles_config: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          label: string
          sort_order: number
          updated_at: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          sort_order?: number
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      pharmacy_sales: {
        Row: {
          balance: number | null
          cashier_id: string | null
          created_at: string | null
          customer_id: string | null
          customer_name: string | null
          customer_phone: string | null
          discount: number | null
          discount_amount: number | null
          id: string
          insurance_claim_id: string | null
          items: Json
          notes: string | null
          paid_amount: number | null
          payment_method: string
          payment_status: string | null
          pharmacy_id: string
          prescription_id: string | null
          served_by: string | null
          subtotal: number
          tax: number | null
          tax_amount: number | null
          total_amount: number
          transaction_id: string
        }
        Insert: {
          balance?: number | null
          cashier_id?: string | null
          created_at?: string | null
          customer_id?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          discount?: number | null
          discount_amount?: number | null
          id?: string
          insurance_claim_id?: string | null
          items: Json
          notes?: string | null
          paid_amount?: number | null
          payment_method: string
          payment_status?: string | null
          pharmacy_id: string
          prescription_id?: string | null
          served_by?: string | null
          subtotal: number
          tax?: number | null
          tax_amount?: number | null
          total_amount: number
          transaction_id: string
        }
        Update: {
          balance?: number | null
          cashier_id?: string | null
          created_at?: string | null
          customer_id?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          discount?: number | null
          discount_amount?: number | null
          id?: string
          insurance_claim_id?: string | null
          items?: Json
          notes?: string | null
          paid_amount?: number | null
          payment_method?: string
          payment_status?: string | null
          pharmacy_id?: string
          prescription_id?: string | null
          served_by?: string | null
          subtotal?: number
          tax?: number | null
          tax_amount?: number | null
          total_amount?: number
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_sales_insurance_claim_id_fkey"
            columns: ["insurance_claim_id"]
            isOneToOne: false
            referencedRelation: "insurance_verifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_sales_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_sales_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_sales_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "pharmacy_sales_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "pharmacy_prescriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_sales_served_by_fkey"
            columns: ["served_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_sales_served_by_fkey"
            columns: ["served_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      pharmacy_staff: {
        Row: {
          created_at: string
          hire_date: string
          id: string
          is_active: boolean
          pharmacy_id: string
          role: string
          user_id: string
        }
        Insert: {
          created_at?: string
          hire_date?: string
          id?: string
          is_active?: boolean
          pharmacy_id: string
          role?: string
          user_id: string
        }
        Update: {
          created_at?: string
          hire_date?: string
          id?: string
          is_active?: boolean
          pharmacy_id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      pharmacy_suppliers: {
        Row: {
          address: string | null
          contact_person: string | null
          created_at: string | null
          email: string | null
          id: string
          is_active: boolean | null
          pharmacy_id: string
          phone: string | null
          supplier_name: string
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          contact_person?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          pharmacy_id: string
          phone?: string | null
          supplier_name: string
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          contact_person?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          pharmacy_id?: string
          phone?: string | null
          supplier_name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_suppliers_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_suppliers_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_suppliers_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      phq9_assessments: {
        Row: {
          assessed_at: string
          clinician_id: string
          created_at: string
          crisis_acknowledged: boolean
          crisis_acknowledged_at: string | null
          id: string
          institution_id: string | null
          notes: string | null
          patient_id: string
          q1: number
          q2: number
          q3: number
          q4: number
          q5: number
          q6: number
          q7: number
          q8: number
          q9: number
          self_harm_risk: boolean
          severity: string
          total_score: number | null
        }
        Insert: {
          assessed_at?: string
          clinician_id: string
          created_at?: string
          crisis_acknowledged?: boolean
          crisis_acknowledged_at?: string | null
          id?: string
          institution_id?: string | null
          notes?: string | null
          patient_id: string
          q1?: number
          q2?: number
          q3?: number
          q4?: number
          q5?: number
          q6?: number
          q7?: number
          q8?: number
          q9?: number
          self_harm_risk?: boolean
          severity?: string
          total_score?: number | null
        }
        Update: {
          assessed_at?: string
          clinician_id?: string
          created_at?: string
          crisis_acknowledged?: boolean
          crisis_acknowledged_at?: string | null
          id?: string
          institution_id?: string | null
          notes?: string | null
          patient_id?: string
          q1?: number
          q2?: number
          q3?: number
          q4?: number
          q5?: number
          q6?: number
          q7?: number
          q8?: number
          q9?: number
          self_harm_risk?: boolean
          severity?: string
          total_score?: number | null
        }
        Relationships: []
      }
      pos_register_sessions: {
        Row: {
          card_sales: number
          cash_sales: number
          cashier_id: string
          closed_at: string | null
          closing_balance: number | null
          closing_notes: string | null
          expected_balance: number | null
          id: string
          mobile_money_sales: number
          opened_at: string
          opening_balance: number
          pharmacy_id: string
          status: string
          total_refunds: number
          total_sales: number
          transaction_count: number
        }
        Insert: {
          card_sales?: number
          cash_sales?: number
          cashier_id: string
          closed_at?: string | null
          closing_balance?: number | null
          closing_notes?: string | null
          expected_balance?: number | null
          id?: string
          mobile_money_sales?: number
          opened_at?: string
          opening_balance?: number
          pharmacy_id: string
          status?: string
          total_refunds?: number
          total_sales?: number
          transaction_count?: number
        }
        Update: {
          card_sales?: number
          cash_sales?: number
          cashier_id?: string
          closed_at?: string | null
          closing_balance?: number | null
          closing_notes?: string | null
          expected_balance?: number | null
          id?: string
          mobile_money_sales?: number
          opened_at?: string
          opening_balance?: number
          pharmacy_id?: string
          status?: string
          total_refunds?: number
          total_sales?: number
          transaction_count?: number
        }
        Relationships: []
      }
      pos_sale_items: {
        Row: {
          batch_number: string | null
          created_at: string
          discount: number
          id: string
          item_name: string
          medication_inventory_id: string | null
          quantity: number
          sale_id: string
          total: number
          unit_price: number
        }
        Insert: {
          batch_number?: string | null
          created_at?: string
          discount?: number
          id?: string
          item_name: string
          medication_inventory_id?: string | null
          quantity?: number
          sale_id: string
          total: number
          unit_price: number
        }
        Update: {
          batch_number?: string | null
          created_at?: string
          discount?: number
          id?: string
          item_name?: string
          medication_inventory_id?: string | null
          quantity?: number
          sale_id?: string
          total?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "pos_sale_items_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "pos_sales"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_sales: {
        Row: {
          cashier_id: string
          created_at: string
          customer_name: string | null
          customer_phone: string | null
          discount_amount: number
          id: string
          notes: string | null
          order_id: string | null
          payment_method: string
          payment_reference: string | null
          pharmacy_id: string
          prescription_id: string | null
          receipt_number: string
          sale_type: string
          status: string
          subtotal: number
          tax_amount: number
          total_amount: number
          updated_at: string
        }
        Insert: {
          cashier_id: string
          created_at?: string
          customer_name?: string | null
          customer_phone?: string | null
          discount_amount?: number
          id?: string
          notes?: string | null
          order_id?: string | null
          payment_method?: string
          payment_reference?: string | null
          pharmacy_id: string
          prescription_id?: string | null
          receipt_number: string
          sale_type?: string
          status?: string
          subtotal?: number
          tax_amount?: number
          total_amount?: number
          updated_at?: string
        }
        Update: {
          cashier_id?: string
          created_at?: string
          customer_name?: string | null
          customer_phone?: string | null
          discount_amount?: number
          id?: string
          notes?: string | null
          order_id?: string | null
          payment_method?: string
          payment_reference?: string | null
          pharmacy_id?: string
          prescription_id?: string | null
          receipt_number?: string
          sale_type?: string
          status?: string
          subtotal?: number
          tax_amount?: number
          total_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      prescription_history: {
        Row: {
          action: string
          action_details: Json | null
          created_at: string | null
          id: string
          performed_by: string | null
          prescription_id: string
        }
        Insert: {
          action: string
          action_details?: Json | null
          created_at?: string | null
          id?: string
          performed_by?: string | null
          prescription_id: string
        }
        Update: {
          action?: string
          action_details?: Json | null
          created_at?: string | null
          id?: string
          performed_by?: string | null
          prescription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prescription_history_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "comprehensive_prescriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      prescription_refill_requests: {
        Row: {
          created_at: string
          decided_at: string | null
          id: string
          patient_id: string
          patient_note: string | null
          prescription_id: string
          provider_id: string
          provider_note: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          decided_at?: string | null
          id?: string
          patient_id: string
          patient_note?: string | null
          prescription_id: string
          provider_id: string
          provider_note?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          id?: string
          patient_id?: string
          patient_note?: string | null
          prescription_id?: string
          provider_id?: string
          provider_note?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      prescription_refills: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          fulfilled_at: string | null
          fulfilled_by: string | null
          id: string
          notes: string | null
          patient_id: string
          prescription_id: string
          rejection_reason: string | null
          requested_at: string | null
          requested_by: string
          status: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          fulfilled_at?: string | null
          fulfilled_by?: string | null
          id?: string
          notes?: string | null
          patient_id: string
          prescription_id: string
          rejection_reason?: string | null
          requested_at?: string | null
          requested_by: string
          status?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          fulfilled_at?: string | null
          fulfilled_by?: string | null
          id?: string
          notes?: string | null
          patient_id?: string
          prescription_id?: string
          rejection_reason?: string | null
          requested_at?: string | null
          requested_by?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prescription_refills_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "comprehensive_prescriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      price_discrepancy_alerts: {
        Row: {
          actual_price: number
          created_at: string | null
          difference_amount: number
          difference_percentage: number
          expected_price: number
          id: string
          institution_id: string | null
          resolved: boolean | null
          resolved_at: string | null
          resolved_by: string | null
          transaction_id: string | null
          transaction_type: string
        }
        Insert: {
          actual_price: number
          created_at?: string | null
          difference_amount: number
          difference_percentage: number
          expected_price: number
          id?: string
          institution_id?: string | null
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          transaction_id?: string | null
          transaction_type: string
        }
        Update: {
          actual_price?: number
          created_at?: string | null
          difference_amount?: number
          difference_percentage?: number
          expected_price?: number
          id?: string
          institution_id?: string | null
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          transaction_id?: string | null
          transaction_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_discrepancy_alerts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_discrepancy_alerts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_discrepancy_alerts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      primary_provider_assignments: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          created_at: string | null
          id: string
          notes: string | null
          patient_id: string
          provider_id: string | null
          updated_at: string | null
        }
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          patient_id: string
          provider_id?: string | null
          updated_at?: string | null
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          patient_id?: string
          provider_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      procedure_executions: {
        Row: {
          appointment_id: string | null
          complications: string | null
          created_at: string | null
          execution_date: string | null
          follow_up_date: string | null
          follow_up_required: boolean | null
          id: string
          institution_id: string | null
          inventory_consumed: Json | null
          notes: string | null
          patient_id: string
          prescription_id: string | null
          procedure_id: string
          provider_id: string | null
          staff_involved: Json | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          appointment_id?: string | null
          complications?: string | null
          created_at?: string | null
          execution_date?: string | null
          follow_up_date?: string | null
          follow_up_required?: boolean | null
          id?: string
          institution_id?: string | null
          inventory_consumed?: Json | null
          notes?: string | null
          patient_id: string
          prescription_id?: string | null
          procedure_id: string
          provider_id?: string | null
          staff_involved?: Json | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          appointment_id?: string | null
          complications?: string | null
          created_at?: string | null
          execution_date?: string | null
          follow_up_date?: string | null
          follow_up_required?: boolean | null
          id?: string
          institution_id?: string | null
          inventory_consumed?: Json | null
          notes?: string | null
          patient_id?: string
          prescription_id?: string | null
          procedure_id?: string
          provider_id?: string | null
          staff_involved?: Json | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "procedure_executions_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procedure_executions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procedure_executions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procedure_executions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "procedure_executions_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "comprehensive_prescriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procedure_executions_procedure_id_fkey"
            columns: ["procedure_id"]
            isOneToOne: false
            referencedRelation: "clinical_procedures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procedure_executions_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procedure_executions_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      procedure_inventory_mapping: {
        Row: {
          created_at: string | null
          id: string
          is_optional: boolean | null
          medication_inventory_id: string | null
          procedure_id: string
          quantity_required: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_optional?: boolean | null
          medication_inventory_id?: string | null
          procedure_id: string
          quantity_required: number
        }
        Update: {
          created_at?: string | null
          id?: string
          is_optional?: boolean | null
          medication_inventory_id?: string | null
          procedure_id?: string
          quantity_required?: number
        }
        Relationships: [
          {
            foreignKeyName: "procedure_inventory_mapping_medication_inventory_id_fkey"
            columns: ["medication_inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory_status_enhanced_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procedure_inventory_mapping_medication_inventory_id_fkey"
            columns: ["medication_inventory_id"]
            isOneToOne: false
            referencedRelation: "medication_inventory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procedure_inventory_mapping_procedure_id_fkey"
            columns: ["procedure_id"]
            isOneToOne: false
            referencedRelation: "clinical_procedures"
            referencedColumns: ["id"]
          },
        ]
      }
      procurement_suppliers: {
        Row: {
          address: string | null
          contact_person: string | null
          created_at: string
          email: string | null
          id: string
          institution_id: string
          is_active: boolean
          payment_terms: string | null
          phone: string | null
          supplier_name: string
        }
        Insert: {
          address?: string | null
          contact_person?: string | null
          created_at?: string
          email?: string | null
          id?: string
          institution_id: string
          is_active?: boolean
          payment_terms?: string | null
          phone?: string | null
          supplier_name: string
        }
        Update: {
          address?: string | null
          contact_person?: string | null
          created_at?: string
          email?: string | null
          id?: string
          institution_id?: string
          is_active?: boolean
          payment_terms?: string | null
          phone?: string | null
          supplier_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "procurement_suppliers_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procurement_suppliers_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procurement_suppliers_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      profiles: {
        Row: {
          accepted_insurances: string[] | null
          accepting_patients: boolean | null
          accepts_insurance: boolean | null
          address: string | null
          admin_level: Database["public"]["Enums"]["admin_level"] | null
          affiliated_hospitals: string[] | null
          allow_research_usage: boolean | null
          appointment_types: string[] | null
          availability_schedule: Json | null
          avatar_url: string | null
          awards_recognition: string[] | null
          bio: string | null
          board_certifications: string[] | null
          city: string | null
          consultation_fee_max: number | null
          consultation_fee_min: number | null
          country: string | null
          created_at: string | null
          data_retention_period: string | null
          date_of_birth: string | null
          email: string | null
          email_marketing_opt_out: boolean
          first_name: string | null
          gender: string | null
          graduation_year: number | null
          home_visits_available: boolean | null
          id: string
          insurance_providers_accepted: string[] | null
          is_profile_complete: boolean | null
          is_shadow_account: boolean
          is_suspended: boolean
          is_verified: boolean | null
          languages_spoken: string[] | null
          last_name: string | null
          latitude: number | null
          location: string | null
          longitude: number | null
          medical_school: string | null
          merged_into: string | null
          phone: string | null
          primary_practice_location: string | null
          professional_references: Json | null
          provider_type:
            | Database["public"]["Enums"]["healthcare_provider_type"]
            | null
          rating: number | null
          research_publications: string[] | null
          reviews_count: number | null
          role: Database["public"]["Enums"]["user_role"]
          share_location: boolean
          share_medical_data: boolean | null
          show_in_search: boolean | null
          specialty: string | null
          state: string | null
          subspecialties: string[] | null
          suspended_at: string | null
          suspension_reason: string | null
          telemedicine_available: boolean | null
          typical_wait_time: string | null
          updated_at: string | null
          years_experience: number | null
          zip_code: string | null
        }
        Insert: {
          accepted_insurances?: string[] | null
          accepting_patients?: boolean | null
          accepts_insurance?: boolean | null
          address?: string | null
          admin_level?: Database["public"]["Enums"]["admin_level"] | null
          affiliated_hospitals?: string[] | null
          allow_research_usage?: boolean | null
          appointment_types?: string[] | null
          availability_schedule?: Json | null
          avatar_url?: string | null
          awards_recognition?: string[] | null
          bio?: string | null
          board_certifications?: string[] | null
          city?: string | null
          consultation_fee_max?: number | null
          consultation_fee_min?: number | null
          country?: string | null
          created_at?: string | null
          data_retention_period?: string | null
          date_of_birth?: string | null
          email?: string | null
          email_marketing_opt_out?: boolean
          first_name?: string | null
          gender?: string | null
          graduation_year?: number | null
          home_visits_available?: boolean | null
          id: string
          insurance_providers_accepted?: string[] | null
          is_profile_complete?: boolean | null
          is_shadow_account?: boolean
          is_suspended?: boolean
          is_verified?: boolean | null
          languages_spoken?: string[] | null
          last_name?: string | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          medical_school?: string | null
          merged_into?: string | null
          phone?: string | null
          primary_practice_location?: string | null
          professional_references?: Json | null
          provider_type?:
            | Database["public"]["Enums"]["healthcare_provider_type"]
            | null
          rating?: number | null
          research_publications?: string[] | null
          reviews_count?: number | null
          role?: Database["public"]["Enums"]["user_role"]
          share_location?: boolean
          share_medical_data?: boolean | null
          show_in_search?: boolean | null
          specialty?: string | null
          state?: string | null
          subspecialties?: string[] | null
          suspended_at?: string | null
          suspension_reason?: string | null
          telemedicine_available?: boolean | null
          typical_wait_time?: string | null
          updated_at?: string | null
          years_experience?: number | null
          zip_code?: string | null
        }
        Update: {
          accepted_insurances?: string[] | null
          accepting_patients?: boolean | null
          accepts_insurance?: boolean | null
          address?: string | null
          admin_level?: Database["public"]["Enums"]["admin_level"] | null
          affiliated_hospitals?: string[] | null
          allow_research_usage?: boolean | null
          appointment_types?: string[] | null
          availability_schedule?: Json | null
          avatar_url?: string | null
          awards_recognition?: string[] | null
          bio?: string | null
          board_certifications?: string[] | null
          city?: string | null
          consultation_fee_max?: number | null
          consultation_fee_min?: number | null
          country?: string | null
          created_at?: string | null
          data_retention_period?: string | null
          date_of_birth?: string | null
          email?: string | null
          email_marketing_opt_out?: boolean
          first_name?: string | null
          gender?: string | null
          graduation_year?: number | null
          home_visits_available?: boolean | null
          id?: string
          insurance_providers_accepted?: string[] | null
          is_profile_complete?: boolean | null
          is_shadow_account?: boolean
          is_suspended?: boolean
          is_verified?: boolean | null
          languages_spoken?: string[] | null
          last_name?: string | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          medical_school?: string | null
          merged_into?: string | null
          phone?: string | null
          primary_practice_location?: string | null
          professional_references?: Json | null
          provider_type?:
            | Database["public"]["Enums"]["healthcare_provider_type"]
            | null
          rating?: number | null
          research_publications?: string[] | null
          reviews_count?: number | null
          role?: Database["public"]["Enums"]["user_role"]
          share_location?: boolean
          share_medical_data?: boolean | null
          show_in_search?: boolean | null
          specialty?: string | null
          state?: string | null
          subspecialties?: string[] | null
          suspended_at?: string | null
          suspension_reason?: string | null
          telemedicine_available?: boolean | null
          typical_wait_time?: string | null
          updated_at?: string | null
          years_experience?: number | null
          zip_code?: string | null
        }
        Relationships: []
      }
      promo_code_redemptions: {
        Row: {
          context: string | null
          discount_applied: number | null
          id: string
          promo_code_id: string
          redeemed_at: string | null
          referral_reward_paid: boolean | null
          referral_spend_met: boolean | null
          referred_by: string | null
          user_id: string
        }
        Insert: {
          context?: string | null
          discount_applied?: number | null
          id?: string
          promo_code_id: string
          redeemed_at?: string | null
          referral_reward_paid?: boolean | null
          referral_spend_met?: boolean | null
          referred_by?: string | null
          user_id: string
        }
        Update: {
          context?: string | null
          discount_applied?: number | null
          id?: string
          promo_code_id?: string
          redeemed_at?: string | null
          referral_reward_paid?: boolean | null
          referral_spend_met?: boolean | null
          referred_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promo_code_redemptions_promo_code_id_fkey"
            columns: ["promo_code_id"]
            isOneToOne: false
            referencedRelation: "promo_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      promo_codes: {
        Row: {
          code: string
          created_at: string | null
          created_by: string | null
          description: string | null
          discount_type: string
          discount_value: number
          id: string
          is_active: boolean | null
          max_uses: number | null
          min_spend_amount: number | null
          promo_type: Database["public"]["Enums"]["promo_code_type"]
          referrer_reward_amount: number | null
          referrer_reward_type: string | null
          target_audience: string
          times_used: number | null
          updated_at: string | null
          valid_from: string | null
          valid_until: string | null
        }
        Insert: {
          code: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          min_spend_amount?: number | null
          promo_type?: Database["public"]["Enums"]["promo_code_type"]
          referrer_reward_amount?: number | null
          referrer_reward_type?: string | null
          target_audience?: string
          times_used?: number | null
          updated_at?: string | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          min_spend_amount?: number | null
          promo_type?: Database["public"]["Enums"]["promo_code_type"]
          referrer_reward_amount?: number | null
          referrer_reward_type?: string | null
          target_audience?: string
          times_used?: number | null
          updated_at?: string | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: []
      }
      promotions: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string | null
          effective_date: string
          employee_id: string
          id: string
          new_job_title: string
          new_salary: number | null
          previous_job_title: string
          previous_salary: number | null
          reason: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          effective_date: string
          employee_id: string
          id?: string
          new_job_title: string
          new_salary?: number | null
          previous_job_title: string
          previous_salary?: number | null
          reason?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          effective_date?: string
          employee_id?: string
          id?: string
          new_job_title?: string
          new_salary?: number | null
          previous_job_title?: string
          previous_salary?: number | null
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "promotions_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotions_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_availability: {
        Row: {
          break_end: string | null
          break_start: string | null
          created_at: string | null
          day_of_week: number
          end_time: string
          id: string
          is_recurring: boolean | null
          provider_id: string
          specific_date: string | null
          start_time: string
        }
        Insert: {
          break_end?: string | null
          break_start?: string | null
          created_at?: string | null
          day_of_week: number
          end_time: string
          id?: string
          is_recurring?: boolean | null
          provider_id: string
          specific_date?: string | null
          start_time: string
        }
        Update: {
          break_end?: string | null
          break_start?: string | null
          created_at?: string | null
          day_of_week?: number
          end_time?: string
          id?: string
          is_recurring?: boolean | null
          provider_id?: string
          specific_date?: string | null
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_availability_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_availability_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_insurance_networks: {
        Row: {
          created_at: string
          id: string
          insurer_name: string
          is_in_network: boolean
          notes: string | null
          plan_codes: string[]
          provider_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          insurer_name: string
          is_in_network?: boolean
          notes?: string | null
          plan_codes?: string[]
          provider_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          insurer_name?: string
          is_in_network?: boolean
          notes?: string | null
          plan_codes?: string[]
          provider_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      provider_locations: {
        Row: {
          created_at: string | null
          id: string
          latitude: number
          longitude: number
          provider_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          latitude: number
          longitude: number
          provider_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          latitude?: number
          longitude?: number
          provider_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_locations_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_locations_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: true
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_module_charter: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          id: string
          module_key: string
          module_name: string
          provider_type: string
          status: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          module_key: string
          module_name: string
          provider_type: string
          status?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          module_key?: string
          module_name?: string
          provider_type?: string
          status?: string
        }
        Relationships: []
      }
      provider_reviews: {
        Row: {
          appointment_id: string | null
          created_at: string | null
          helpful_count: number | null
          id: string
          is_verified: boolean | null
          is_visible: boolean | null
          patient_id: string
          provider_id: string
          provider_response: string | null
          provider_response_at: string | null
          rating: number
          review_text: string | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          appointment_id?: string | null
          created_at?: string | null
          helpful_count?: number | null
          id?: string
          is_verified?: boolean | null
          is_visible?: boolean | null
          patient_id: string
          provider_id: string
          provider_response?: string | null
          provider_response_at?: string | null
          rating: number
          review_text?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          appointment_id?: string | null
          created_at?: string | null
          helpful_count?: number | null
          id?: string
          is_verified?: boolean | null
          is_visible?: boolean | null
          patient_id?: string
          provider_id?: string
          provider_response?: string | null
          provider_response_at?: string | null
          rating?: number
          review_text?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "provider_reviews_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: true
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_reviews_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_reviews_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_reviews_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_reviews_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_statistics: {
        Row: {
          average_rating: number | null
          cancelled_appointments: number | null
          completed_appointments: number | null
          id: string
          no_show_count: number | null
          provider_id: string
          response_rate: number | null
          total_appointments: number | null
          total_patients: number | null
          total_reviews: number | null
          updated_at: string | null
        }
        Insert: {
          average_rating?: number | null
          cancelled_appointments?: number | null
          completed_appointments?: number | null
          id?: string
          no_show_count?: number | null
          provider_id: string
          response_rate?: number | null
          total_appointments?: number | null
          total_patients?: number | null
          total_reviews?: number | null
          updated_at?: string | null
        }
        Update: {
          average_rating?: number | null
          cancelled_appointments?: number | null
          completed_appointments?: number | null
          id?: string
          no_show_count?: number | null
          provider_id?: string
          response_rate?: number | null
          total_appointments?: number | null
          total_patients?: number | null
          total_reviews?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "provider_statistics_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_statistics_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: true
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_team_members: {
        Row: {
          created_at: string | null
          id: string
          invited_at: string | null
          joined_at: string | null
          member_email: string
          member_id: string | null
          owner_id: string
          role_title: string
          specialty_role_id: string | null
          status: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          invited_at?: string | null
          joined_at?: string | null
          member_email: string
          member_id?: string | null
          owner_id: string
          role_title: string
          specialty_role_id?: string | null
          status?: string
        }
        Update: {
          created_at?: string | null
          id?: string
          invited_at?: string | null
          joined_at?: string | null
          member_email?: string
          member_id?: string | null
          owner_id?: string
          role_title?: string
          specialty_role_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_team_members_specialty_role_id_fkey"
            columns: ["specialty_role_id"]
            isOneToOne: false
            referencedRelation: "specialty_staff_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_time_slots: {
        Row: {
          created_at: string | null
          date: string
          end_time: string
          id: string
          institution_id: string | null
          is_available: boolean | null
          is_booked: boolean | null
          is_recurring: boolean | null
          provider_id: string
          recurrence_pattern: string | null
          slot_date: string | null
          slot_type: string | null
          start_time: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          date: string
          end_time: string
          id?: string
          institution_id?: string | null
          is_available?: boolean | null
          is_booked?: boolean | null
          is_recurring?: boolean | null
          provider_id: string
          recurrence_pattern?: string | null
          slot_date?: string | null
          slot_type?: string | null
          start_time: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          date?: string
          end_time?: string
          id?: string
          institution_id?: string | null
          is_available?: boolean | null
          is_booked?: boolean | null
          is_recurring?: boolean | null
          provider_id?: string
          recurrence_pattern?: string | null
          slot_date?: string | null
          slot_type?: string | null
          start_time?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      provider_types: {
        Row: {
          code: string
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean
          name: string
          requires_license: boolean
          requires_verification: boolean
        }
        Insert: {
          code: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          name: string
          requires_license?: boolean
          requires_verification?: boolean
        }
        Update: {
          code?: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          name?: string
          requires_license?: boolean
          requires_verification?: boolean
        }
        Relationships: []
      }
      purchase_order_items: {
        Row: {
          batch_number: string | null
          created_at: string | null
          expiry_date: string | null
          id: string
          item_name: string
          medication_inventory_id: string | null
          notes: string | null
          purchase_order_id: string
          quantity_ordered: number
          quantity_received: number | null
          received_date: string | null
          total_price: number | null
          unit: string
          unit_price: number
          updated_at: string | null
        }
        Insert: {
          batch_number?: string | null
          created_at?: string | null
          expiry_date?: string | null
          id?: string
          item_name: string
          medication_inventory_id?: string | null
          notes?: string | null
          purchase_order_id: string
          quantity_ordered: number
          quantity_received?: number | null
          received_date?: string | null
          total_price?: number | null
          unit?: string
          unit_price: number
          updated_at?: string | null
        }
        Update: {
          batch_number?: string | null
          created_at?: string | null
          expiry_date?: string | null
          id?: string
          item_name?: string
          medication_inventory_id?: string | null
          notes?: string | null
          purchase_order_id?: string
          quantity_ordered?: number
          quantity_received?: number | null
          received_date?: string | null
          total_price?: number | null
          unit?: string
          unit_price?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_order_items_medication_inventory_id_fkey"
            columns: ["medication_inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory_status_enhanced_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_medication_inventory_id_fkey"
            columns: ["medication_inventory_id"]
            isOneToOne: false
            referencedRelation: "medication_inventory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          actual_delivery_date: string | null
          approved_at: string | null
          approved_by: string | null
          created_at: string | null
          created_by: string | null
          discount_amount: number | null
          expected_delivery_date: string | null
          final_amount: number | null
          id: string
          institution_id: string
          notes: string | null
          order_date: string
          order_number: string
          payment_terms: string | null
          shipping_address: string | null
          status: string | null
          supplier_id: string | null
          tax_amount: number | null
          total_amount: number | null
          updated_at: string | null
        }
        Insert: {
          actual_delivery_date?: string | null
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          created_by?: string | null
          discount_amount?: number | null
          expected_delivery_date?: string | null
          final_amount?: number | null
          id?: string
          institution_id: string
          notes?: string | null
          order_date?: string
          order_number: string
          payment_terms?: string | null
          shipping_address?: string | null
          status?: string | null
          supplier_id?: string | null
          tax_amount?: number | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Update: {
          actual_delivery_date?: string | null
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          created_by?: string | null
          discount_amount?: number | null
          expected_delivery_date?: string | null
          final_amount?: number | null
          id?: string
          institution_id?: string
          notes?: string | null
          order_date?: string
          order_number?: string
          payment_terms?: string | null
          shipping_address?: string | null
          status?: string | null
          supplier_id?: string | null
          tax_amount?: number | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "procurement_suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          created_at: string | null
          id: string
          subscription: Json
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          subscription: Json
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          subscription?: Json
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      queue_tokens: {
        Row: {
          assigned_doctor_id: string | null
          check_in_time: string
          completed_time: string | null
          created_at: string
          created_by: string
          department: string
          id: string
          institution_id: string
          notes: string | null
          patient_id: string | null
          patient_name: string
          priority: Database["public"]["Enums"]["queue_priority"]
          serving_start_time: string | null
          status: Database["public"]["Enums"]["queue_status"]
          token_number: string
          updated_at: string
        }
        Insert: {
          assigned_doctor_id?: string | null
          check_in_time?: string
          completed_time?: string | null
          created_at?: string
          created_by: string
          department?: string
          id?: string
          institution_id: string
          notes?: string | null
          patient_id?: string | null
          patient_name: string
          priority?: Database["public"]["Enums"]["queue_priority"]
          serving_start_time?: string | null
          status?: Database["public"]["Enums"]["queue_status"]
          token_number: string
          updated_at?: string
        }
        Update: {
          assigned_doctor_id?: string | null
          check_in_time?: string
          completed_time?: string | null
          created_at?: string
          created_by?: string
          department?: string
          id?: string
          institution_id?: string
          notes?: string | null
          patient_id?: string | null
          patient_name?: string
          priority?: Database["public"]["Enums"]["queue_priority"]
          serving_start_time?: string | null
          status?: Database["public"]["Enums"]["queue_status"]
          token_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "queue_tokens_assigned_doctor_id_fkey"
            columns: ["assigned_doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "queue_tokens_assigned_doctor_id_fkey"
            columns: ["assigned_doctor_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "queue_tokens_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "queue_tokens_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "queue_tokens_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "queue_tokens_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "queue_tokens_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      radiology_requests: {
        Row: {
          body_part: string | null
          created_at: string | null
          exam_name: string
          exam_type: string
          hospital_id: string
          id: string
          image_url: string | null
          modality: string | null
          notes: string | null
          patient_id: string
          priority: string | null
          report: string | null
          report_date: string | null
          reported_by: string | null
          request_date: string | null
          request_number: string
          requested_by: string
          scheduled_date: string | null
          scheduled_time: string | null
          status: string | null
          study_name: string | null
          updated_at: string | null
        }
        Insert: {
          body_part?: string | null
          created_at?: string | null
          exam_name: string
          exam_type: string
          hospital_id: string
          id?: string
          image_url?: string | null
          modality?: string | null
          notes?: string | null
          patient_id: string
          priority?: string | null
          report?: string | null
          report_date?: string | null
          reported_by?: string | null
          request_date?: string | null
          request_number: string
          requested_by: string
          scheduled_date?: string | null
          scheduled_time?: string | null
          status?: string | null
          study_name?: string | null
          updated_at?: string | null
        }
        Update: {
          body_part?: string | null
          created_at?: string | null
          exam_name?: string
          exam_type?: string
          hospital_id?: string
          id?: string
          image_url?: string | null
          modality?: string | null
          notes?: string | null
          patient_id?: string
          priority?: string | null
          report?: string | null
          report_date?: string | null
          reported_by?: string | null
          request_date?: string | null
          request_number?: string
          requested_by?: string
          scheduled_date?: string | null
          scheduled_time?: string | null
          status?: string | null
          study_name?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "radiology_requests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "radiology_requests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "radiology_requests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      reconciliations: {
        Row: {
          bank_account_id: string
          book_balance: number
          created_at: string | null
          difference: number
          id: string
          institution_id: string
          notes: string | null
          reconciled_by: string | null
          reconciliation_date: string
          statement_balance: number
          status: string | null
          updated_at: string | null
        }
        Insert: {
          bank_account_id: string
          book_balance: number
          created_at?: string | null
          difference: number
          id?: string
          institution_id: string
          notes?: string | null
          reconciled_by?: string | null
          reconciliation_date: string
          statement_balance: number
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          bank_account_id?: string
          book_balance?: number
          created_at?: string | null
          difference?: number
          id?: string
          institution_id?: string
          notes?: string | null
          reconciled_by?: string | null
          reconciliation_date?: string
          statement_balance?: number
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reconciliations_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reconciliations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reconciliations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reconciliations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "reconciliations_reconciled_by_fkey"
            columns: ["reconciled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reconciliations_reconciled_by_fkey"
            columns: ["reconciled_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      record_status_config: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          label: string
          sort_order: number
          updated_at: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          sort_order?: number
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      referral_links: {
        Row: {
          created_at: string | null
          id: string
          promo_code_id: string | null
          referral_code: string
          referrer_id: string
          total_conversions: number | null
          total_referrals: number | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          promo_code_id?: string | null
          referral_code: string
          referrer_id: string
          total_conversions?: number | null
          total_referrals?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          promo_code_id?: string | null
          referral_code?: string
          referrer_id?: string
          total_conversions?: number | null
          total_referrals?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "referral_links_promo_code_id_fkey"
            columns: ["promo_code_id"]
            isOneToOne: false
            referencedRelation: "promo_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          created_at: string | null
          diagnosis: string | null
          feedback_at: string | null
          feedback_by: string | null
          feedback_notes: string | null
          hospital_id: string
          id: string
          notes: string | null
          outcome_status: string | null
          patient_id: string
          priority: string | null
          reason_for_referral: string
          referral_date: string
          referral_number: string
          referred_to_department: string | null
          referred_to_doctor: string | null
          referred_to_hospital_id: string | null
          referred_to_name: string | null
          referring_doctor_id: string
          status: string | null
          treatment_summary: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          diagnosis?: string | null
          feedback_at?: string | null
          feedback_by?: string | null
          feedback_notes?: string | null
          hospital_id: string
          id?: string
          notes?: string | null
          outcome_status?: string | null
          patient_id: string
          priority?: string | null
          reason_for_referral: string
          referral_date?: string
          referral_number: string
          referred_to_department?: string | null
          referred_to_doctor?: string | null
          referred_to_hospital_id?: string | null
          referred_to_name?: string | null
          referring_doctor_id: string
          status?: string | null
          treatment_summary?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          diagnosis?: string | null
          feedback_at?: string | null
          feedback_by?: string | null
          feedback_notes?: string | null
          hospital_id?: string
          id?: string
          notes?: string | null
          outcome_status?: string | null
          patient_id?: string
          priority?: string | null
          reason_for_referral?: string
          referral_date?: string
          referral_number?: string
          referred_to_department?: string | null
          referred_to_doctor?: string | null
          referred_to_hospital_id?: string | null
          referred_to_name?: string | null
          referring_doctor_id?: string
          status?: string | null
          treatment_summary?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referrals_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "referrals_referred_to_hospital_id_fkey"
            columns: ["referred_to_hospital_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referred_to_hospital_id_fkey"
            columns: ["referred_to_hospital_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referred_to_hospital_id_fkey"
            columns: ["referred_to_hospital_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      refunds: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          payment_id: string
          reason: string
          status: string
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          payment_id: string
          reason: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          payment_id?: string
          reason?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "refunds_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      regions: {
        Row: {
          code: string
          country_id: string
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
          regional_compliance: Json | null
          tax_rate: number | null
          updated_at: string | null
        }
        Insert: {
          code: string
          country_id: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          regional_compliance?: Json | null
          tax_rate?: number | null
          updated_at?: string | null
        }
        Update: {
          code?: string
          country_id?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          regional_compliance?: Json | null
          tax_rate?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "regions_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      relationship_types: {
        Row: {
          code: string
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean
          name: string
        }
        Insert: {
          code: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          code?: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      reminder_notifications: {
        Row: {
          acknowledged: boolean
          acknowledged_at: string | null
          created_at: string
          id: string
          notification_type: string
          reminder_id: string
          user_id: string
        }
        Insert: {
          acknowledged?: boolean
          acknowledged_at?: string | null
          created_at?: string
          id?: string
          notification_type: string
          reminder_id: string
          user_id: string
        }
        Update: {
          acknowledged?: boolean
          acknowledged_at?: string | null
          created_at?: string
          id?: string
          notification_type?: string
          reminder_id?: string
          user_id?: string
        }
        Relationships: []
      }
      research_studies: {
        Row: {
          created_at: string
          description: string | null
          end_date: string | null
          ethics_approval_number: string | null
          id: string
          institution_id: string
          principal_investigator: string | null
          start_date: string | null
          status: string
          study_type: string | null
          title: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          end_date?: string | null
          ethics_approval_number?: string | null
          id?: string
          institution_id: string
          principal_investigator?: string | null
          start_date?: string | null
          status?: string
          study_type?: string | null
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          end_date?: string | null
          ethics_approval_number?: string | null
          id?: string
          institution_id?: string
          principal_investigator?: string | null
          start_date?: string | null
          status?: string
          study_type?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "research_studies_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "research_studies_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "research_studies_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      resignations: {
        Row: {
          approved_by: string | null
          created_at: string | null
          employee_id: string
          exit_interview_completed: boolean | null
          exit_interview_notes: string | null
          handover_completed: boolean | null
          id: string
          last_working_day: string
          notice_period_days: number | null
          reason: string | null
          resignation_date: string
          updated_at: string | null
        }
        Insert: {
          approved_by?: string | null
          created_at?: string | null
          employee_id: string
          exit_interview_completed?: boolean | null
          exit_interview_notes?: string | null
          handover_completed?: boolean | null
          id?: string
          last_working_day: string
          notice_period_days?: number | null
          reason?: string | null
          resignation_date: string
          updated_at?: string | null
        }
        Update: {
          approved_by?: string | null
          created_at?: string | null
          employee_id?: string
          exit_interview_completed?: boolean | null
          exit_interview_notes?: string | null
          handover_completed?: boolean | null
          id?: string
          last_working_day?: string
          notice_period_days?: number | null
          reason?: string | null
          resignation_date?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resignations_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resignations_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      revenue: {
        Row: {
          account_id: string | null
          amount: number
          category_id: string | null
          created_at: string | null
          currency: string
          customer: string | null
          description: string
          id: string
          institution_id: string
          payment_method: string | null
          received_by: string | null
          reference_number: string | null
          revenue_date: string
          revenue_number: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          account_id?: string | null
          amount: number
          category_id?: string | null
          created_at?: string | null
          currency?: string
          customer?: string | null
          description: string
          id?: string
          institution_id: string
          payment_method?: string | null
          received_by?: string | null
          reference_number?: string | null
          revenue_date?: string
          revenue_number: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          account_id?: string | null
          amount?: number
          category_id?: string | null
          created_at?: string | null
          currency?: string
          customer?: string | null
          description?: string
          id?: string
          institution_id?: string
          payment_method?: string | null
          received_by?: string | null
          reference_number?: string | null
          revenue_date?: string
          revenue_number?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "revenue_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revenue_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "revenue_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revenue_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revenue_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revenue_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "revenue_received_by_fkey"
            columns: ["received_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revenue_received_by_fkey"
            columns: ["received_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      revenue_audit_log: {
        Row: {
          adjusted_amount: number | null
          approved_by: string | null
          created_at: string | null
          flagged_for_review: boolean | null
          id: string
          institution_id: string | null
          original_amount: number | null
          performed_by: string | null
          reason: string | null
          reviewed_at: string | null
          risk_score: number | null
          status: string | null
          transaction_id: string | null
          transaction_type: string
        }
        Insert: {
          adjusted_amount?: number | null
          approved_by?: string | null
          created_at?: string | null
          flagged_for_review?: boolean | null
          id?: string
          institution_id?: string | null
          original_amount?: number | null
          performed_by?: string | null
          reason?: string | null
          reviewed_at?: string | null
          risk_score?: number | null
          status?: string | null
          transaction_id?: string | null
          transaction_type: string
        }
        Update: {
          adjusted_amount?: number | null
          approved_by?: string | null
          created_at?: string | null
          flagged_for_review?: boolean | null
          id?: string
          institution_id?: string | null
          original_amount?: number | null
          performed_by?: string | null
          reason?: string | null
          reviewed_at?: string | null
          risk_score?: number | null
          status?: string | null
          transaction_id?: string | null
          transaction_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "revenue_audit_log_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revenue_audit_log_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revenue_audit_log_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      revenue_categories: {
        Row: {
          category_code: string
          category_name: string
          created_at: string | null
          description: string | null
          id: string
          institution_id: string
          is_active: boolean | null
          updated_at: string | null
        }
        Insert: {
          category_code: string
          category_name: string
          created_at?: string | null
          description?: string | null
          id?: string
          institution_id: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Update: {
          category_code?: string
          category_name?: string
          created_at?: string | null
          description?: string | null
          id?: string
          institution_id?: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "revenue_categories_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revenue_categories_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revenue_categories_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      revenue_events: {
        Row: {
          amount: number
          created_at: string | null
          currency: string
          event_type: string
          id: string
          metadata: Json | null
          plan_id: string | null
          source: string
          user_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          currency?: string
          event_type: string
          id?: string
          metadata?: Json | null
          plan_id?: string | null
          source: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          currency?: string
          event_type?: string
          id?: string
          metadata?: Json | null
          plan_id?: string | null
          source?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "revenue_events_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string
          provider_id: string
          rating: number
          reviewer_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string | null
          id?: string
          provider_id: string
          rating: number
          reviewer_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          id?: string
          provider_id?: string
          rating?: number
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      sample_collections: {
        Row: {
          address: string | null
          barcode: string
          collected_at: string | null
          collected_by: string | null
          collection_type: string
          created_at: string
          created_by: string | null
          id: string
          institution_id: string | null
          patient_id: string | null
          patient_name: string
          sample_type: string
          scheduled_time: string | null
          status: string
          updated_at: string
        }
        Insert: {
          address?: string | null
          barcode: string
          collected_at?: string | null
          collected_by?: string | null
          collection_type?: string
          created_at?: string
          created_by?: string | null
          id?: string
          institution_id?: string | null
          patient_id?: string | null
          patient_name: string
          sample_type?: string
          scheduled_time?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          barcode?: string
          collected_at?: string | null
          collected_by?: string | null
          collection_type?: string
          created_at?: string
          created_by?: string | null
          id?: string
          institution_id?: string | null
          patient_id?: string | null
          patient_name?: string
          sample_type?: string
          scheduled_time?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sample_collections_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sample_collections_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sample_collections_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "sample_collections_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sample_collections_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      scribe_sessions: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          consultation_id: string | null
          created_at: string
          generated_notes: Json | null
          id: string
          patient_consented: boolean
          patient_id: string | null
          provider_id: string
          status: string
          transcript_text: string
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          consultation_id?: string | null
          created_at?: string
          generated_notes?: Json | null
          id?: string
          patient_consented?: boolean
          patient_id?: string | null
          provider_id: string
          status?: string
          transcript_text?: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          consultation_id?: string | null
          created_at?: string
          generated_notes?: Json | null
          id?: string
          patient_consented?: boolean
          patient_id?: string | null
          provider_id?: string
          status?: string
          transcript_text?: string
          updated_at?: string
        }
        Relationships: []
      }
      security_audit_log: {
        Row: {
          created_at: string | null
          event_data: Json | null
          event_type: string
          id: string
          ip_address: unknown
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          event_data?: Json | null
          event_type: string
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          event_data?: Json | null
          event_type?: string
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_events: {
        Row: {
          created_at: string | null
          event_data: Json | null
          id: string
          ip_address: string | null
          resolved: boolean | null
          resolved_at: string | null
          resolved_by: string | null
          severity: string
          timestamp: string | null
          type: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          event_data?: Json | null
          id?: string
          ip_address?: string | null
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity: string
          timestamp?: string | null
          type: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          event_data?: Json | null
          id?: string
          ip_address?: string | null
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          timestamp?: string | null
          type?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      service_categories: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          min_experience_level: Database["public"]["Enums"]["experience_level"]
          name: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          min_experience_level?: Database["public"]["Enums"]["experience_level"]
          name: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          min_experience_level?: Database["public"]["Enums"]["experience_level"]
          name?: string
        }
        Relationships: []
      }
      service_pricing: {
        Row: {
          base_price: number
          category: string | null
          created_at: string
          currency: string
          id: string
          institution_id: string | null
          is_active: boolean
          service_code: string
          service_label: string
          tax_template_id: string | null
          updated_at: string
        }
        Insert: {
          base_price?: number
          category?: string | null
          created_at?: string
          currency?: string
          id?: string
          institution_id?: string | null
          is_active?: boolean
          service_code: string
          service_label: string
          tax_template_id?: string | null
          updated_at?: string
        }
        Update: {
          base_price?: number
          category?: string | null
          created_at?: string
          currency?: string
          id?: string
          institution_id?: string | null
          is_active?: boolean
          service_code?: string
          service_label?: string
          tax_template_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_pricing_tax_template_id_fkey"
            columns: ["tax_template_id"]
            isOneToOne: false
            referencedRelation: "tax_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      service_tariffs: {
        Row: {
          base_price: number
          category: string
          code: string
          cost_price: number
          created_at: string
          currency: string
          department: string | null
          id: string
          institution_id: string
          insurance_price: number | null
          is_active: boolean
          name: string
          updated_at: string
        }
        Insert: {
          base_price?: number
          category?: string
          code: string
          cost_price?: number
          created_at?: string
          currency?: string
          department?: string | null
          id?: string
          institution_id: string
          insurance_price?: number | null
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          base_price?: number
          category?: string
          code?: string
          cost_price?: number
          created_at?: string
          currency?: string
          department?: string | null
          id?: string
          institution_id?: string
          insurance_price?: number | null
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_tariffs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_tariffs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_tariffs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      severity_levels_config: {
        Row: {
          color_class: string
          created_at: string
          id: string
          is_active: boolean
          label: string
          sort_order: number
          updated_at: string
          value: string
        }
        Insert: {
          color_class: string
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          sort_order?: number
          updated_at?: string
          value: string
        }
        Update: {
          color_class?: string
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      shift_assignments: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          created_at: string | null
          id: string
          institution_id: string
          notes: string | null
          shift_date: string
          shift_id: string
          staff_id: string
          status: string
          updated_at: string | null
        }
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          created_at?: string | null
          id?: string
          institution_id: string
          notes?: string | null
          shift_date: string
          shift_id: string
          staff_id: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          created_at?: string | null
          id?: string
          institution_id?: string
          notes?: string | null
          shift_date?: string
          shift_id?: string
          staff_id?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shift_assignments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_assignments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_assignments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "shift_assignments_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "medical_shifts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_assignments_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_assignments_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_schedules: {
        Row: {
          created_at: string | null
          created_by: string | null
          department: string | null
          end_time: string
          id: string
          institution_id: string
          notes: string | null
          shift_date: string
          shift_type: string
          staff_id: string
          staff_name: string | null
          start_time: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          department?: string | null
          end_time: string
          id?: string
          institution_id: string
          notes?: string | null
          shift_date: string
          shift_type: string
          staff_id: string
          staff_name?: string | null
          start_time: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          department?: string | null
          end_time?: string
          id?: string
          institution_id?: string
          notes?: string | null
          shift_date?: string
          shift_type?: string
          staff_id?: string
          staff_name?: string | null
          start_time?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shift_schedules_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_schedules_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_schedules_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      shift_types_config: {
        Row: {
          color_class: string | null
          created_at: string
          id: string
          is_active: boolean
          label: string
          sort_order: number
          updated_at: string
          value: string
        }
        Insert: {
          color_class?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          sort_order?: number
          updated_at?: string
          value: string
        }
        Update: {
          color_class?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      smart_invoices: {
        Row: {
          created_at: string | null
          currency: string
          customer_name: string
          customer_tpin: string | null
          error_message: string | null
          id: string
          institution_id: string
          invoice_date: string
          invoice_number: string
          last_sync_attempt: string | null
          net_amount: number
          sis_invoice_number: string | null
          sis_response: Json | null
          sync_attempts: number
          sync_status: string
          total_amount: number
          updated_at: string | null
          vat_amount: number
          withholding_tax_amount: number
        }
        Insert: {
          created_at?: string | null
          currency?: string
          customer_name: string
          customer_tpin?: string | null
          error_message?: string | null
          id?: string
          institution_id: string
          invoice_date: string
          invoice_number: string
          last_sync_attempt?: string | null
          net_amount: number
          sis_invoice_number?: string | null
          sis_response?: Json | null
          sync_attempts?: number
          sync_status?: string
          total_amount: number
          updated_at?: string | null
          vat_amount?: number
          withholding_tax_amount?: number
        }
        Update: {
          created_at?: string | null
          currency?: string
          customer_name?: string
          customer_tpin?: string | null
          error_message?: string | null
          id?: string
          institution_id?: string
          invoice_date?: string
          invoice_number?: string
          last_sync_attempt?: string | null
          net_amount?: number
          sis_invoice_number?: string | null
          sis_response?: Json | null
          sync_attempts?: number
          sync_status?: string
          total_amount?: number
          updated_at?: string | null
          vat_amount?: number
          withholding_tax_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "smart_invoices_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "smart_invoices_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "smart_invoices_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      sms_logs: {
        Row: {
          cost: number | null
          created_at: string
          id: string
          message: string
          patient_id: string | null
          phone: string
          provider: string | null
          response_data: Json | null
          status: string
          type: string
        }
        Insert: {
          cost?: number | null
          created_at?: string
          id?: string
          message: string
          patient_id?: string | null
          phone: string
          provider?: string | null
          response_data?: Json | null
          status?: string
          type: string
        }
        Update: {
          cost?: number | null
          created_at?: string
          id?: string
          message?: string
          patient_id?: string | null
          phone?: string
          provider?: string | null
          response_data?: Json | null
          status?: string
          type?: string
        }
        Relationships: []
      }
      specialist_session_templates: {
        Row: {
          contraindications: string[] | null
          created_at: string | null
          created_by: string | null
          default_duration_minutes: number | null
          id: string
          institution_id: string | null
          is_active: boolean | null
          post_session_checklist: Json | null
          pre_session_checklist: Json | null
          protocol_steps: Json | null
          required_equipment: string[] | null
          specialty_type: string
          template_name: string
          updated_at: string | null
        }
        Insert: {
          contraindications?: string[] | null
          created_at?: string | null
          created_by?: string | null
          default_duration_minutes?: number | null
          id?: string
          institution_id?: string | null
          is_active?: boolean | null
          post_session_checklist?: Json | null
          pre_session_checklist?: Json | null
          protocol_steps?: Json | null
          required_equipment?: string[] | null
          specialty_type: string
          template_name: string
          updated_at?: string | null
        }
        Update: {
          contraindications?: string[] | null
          created_at?: string | null
          created_by?: string | null
          default_duration_minutes?: number | null
          id?: string
          institution_id?: string | null
          is_active?: boolean | null
          post_session_checklist?: Json | null
          pre_session_checklist?: Json | null
          protocol_steps?: Json | null
          required_equipment?: string[] | null
          specialty_type?: string
          template_name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "specialist_session_templates_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_session_templates_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_session_templates_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      specialist_sessions: {
        Row: {
          complications: string | null
          created_at: string | null
          end_time: string | null
          id: string
          institution_id: string | null
          medications_administered: Json | null
          next_session_date: string | null
          outcome: string | null
          patient_id: string | null
          patient_name: string
          protocol_notes: string | null
          provider_id: string | null
          session_date: string
          session_number: number | null
          specialty_type: string
          start_time: string | null
          status: string
          template_id: string | null
          total_sessions: number | null
          updated_at: string | null
          vitals_after: Json | null
          vitals_before: Json | null
        }
        Insert: {
          complications?: string | null
          created_at?: string | null
          end_time?: string | null
          id?: string
          institution_id?: string | null
          medications_administered?: Json | null
          next_session_date?: string | null
          outcome?: string | null
          patient_id?: string | null
          patient_name: string
          protocol_notes?: string | null
          provider_id?: string | null
          session_date: string
          session_number?: number | null
          specialty_type: string
          start_time?: string | null
          status?: string
          template_id?: string | null
          total_sessions?: number | null
          updated_at?: string | null
          vitals_after?: Json | null
          vitals_before?: Json | null
        }
        Update: {
          complications?: string | null
          created_at?: string | null
          end_time?: string | null
          id?: string
          institution_id?: string | null
          medications_administered?: Json | null
          next_session_date?: string | null
          outcome?: string | null
          patient_id?: string | null
          patient_name?: string
          protocol_notes?: string | null
          provider_id?: string | null
          session_date?: string
          session_number?: number | null
          specialty_type?: string
          start_time?: string | null
          status?: string
          template_id?: string | null
          total_sessions?: number | null
          updated_at?: string | null
          vitals_after?: Json | null
          vitals_before?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "specialist_sessions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_sessions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_sessions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "specialist_sessions_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "specialist_session_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      specialized_care_categories: {
        Row: {
          color_class: string
          created_at: string | null
          display_order: number | null
          icon_name: string
          id: string
          name: string
          route: string
        }
        Insert: {
          color_class: string
          created_at?: string | null
          display_order?: number | null
          icon_name: string
          id: string
          name: string
          route: string
        }
        Update: {
          color_class?: string
          created_at?: string | null
          display_order?: number | null
          icon_name?: string
          id?: string
          name?: string
          route?: string
        }
        Relationships: []
      }
      specialty_booking_fees: {
        Row: {
          booking_fee: number
          created_at: string
          currency: string
          id: string
          is_active: boolean
          location_tier: string
          specialty: string
          updated_at: string
        }
        Insert: {
          booking_fee: number
          created_at?: string
          currency?: string
          id?: string
          is_active?: boolean
          location_tier?: string
          specialty: string
          updated_at?: string
        }
        Update: {
          booking_fee?: number
          created_at?: string
          currency?: string
          id?: string
          is_active?: boolean
          location_tier?: string
          specialty?: string
          updated_at?: string
        }
        Relationships: []
      }
      specialty_staff_roles: {
        Row: {
          code: string | null
          created_at: string | null
          description: string | null
          id: string
          is_clinical: boolean | null
          requires_license: boolean | null
          role_name: string
          specialty_id: string
        }
        Insert: {
          code?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_clinical?: boolean | null
          requires_license?: boolean | null
          role_name: string
          specialty_id: string
        }
        Update: {
          code?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_clinical?: boolean | null
          requires_license?: boolean | null
          role_name?: string
          specialty_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialty_staff_roles_specialty_id_fkey"
            columns: ["specialty_id"]
            isOneToOne: false
            referencedRelation: "clinic_specialty_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_attendance: {
        Row: {
          clock_in: string | null
          clock_out: string | null
          created_at: string
          date: string
          hours_worked: number | null
          id: string
          institution_id: string
          notes: string | null
          overtime_hours: number | null
          recorded_by: string | null
          staff_id: string
          status: Database["public"]["Enums"]["attendance_status"]
          updated_at: string
        }
        Insert: {
          clock_in?: string | null
          clock_out?: string | null
          created_at?: string
          date?: string
          hours_worked?: number | null
          id?: string
          institution_id: string
          notes?: string | null
          overtime_hours?: number | null
          recorded_by?: string | null
          staff_id: string
          status?: Database["public"]["Enums"]["attendance_status"]
          updated_at?: string
        }
        Update: {
          clock_in?: string | null
          clock_out?: string | null
          created_at?: string
          date?: string
          hours_worked?: number | null
          id?: string
          institution_id?: string
          notes?: string | null
          overtime_hours?: number | null
          recorded_by?: string | null
          staff_id?: string
          status?: Database["public"]["Enums"]["attendance_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_attendance_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_attendance_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_attendance_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      staff_invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          department_id: string | null
          department_name: string | null
          email: string
          expires_at: string
          id: string
          institution_id: string
          invited_by: string | null
          specialty: string | null
          staff_role: string
          status: string
          token: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          department_id?: string | null
          department_name?: string | null
          email: string
          expires_at?: string
          id?: string
          institution_id: string
          invited_by?: string | null
          specialty?: string | null
          staff_role?: string
          status?: string
          token?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          department_id?: string | null
          department_name?: string | null
          email?: string
          expires_at?: string
          id?: string
          institution_id?: string
          invited_by?: string | null
          specialty?: string | null
          staff_role?: string
          status?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_invitations_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_invitations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_invitations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_invitations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      staff_roles_config: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          label: string
          sort_order: number
          updated_at: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          sort_order?: number
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      staff_schedules: {
        Row: {
          assigned_patients: Json | null
          created_at: string | null
          department_id: string | null
          id: string
          institution_id: string | null
          is_on_call: boolean | null
          notes: string | null
          role_id: string | null
          shift_date: string
          shift_end: string
          shift_start: string
          shift_type: string
          staff_id: string
          updated_at: string | null
        }
        Insert: {
          assigned_patients?: Json | null
          created_at?: string | null
          department_id?: string | null
          id?: string
          institution_id?: string | null
          is_on_call?: boolean | null
          notes?: string | null
          role_id?: string | null
          shift_date: string
          shift_end: string
          shift_start: string
          shift_type: string
          staff_id: string
          updated_at?: string | null
        }
        Update: {
          assigned_patients?: Json | null
          created_at?: string | null
          department_id?: string | null
          id?: string
          institution_id?: string | null
          is_on_call?: boolean | null
          notes?: string | null
          role_id?: string | null
          shift_date?: string
          shift_end?: string
          shift_start?: string
          shift_type?: string
          staff_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_schedules_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_schedules_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_schedules_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_schedules_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "staff_schedules_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "care_team_roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_schedules_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_schedules_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_shifts: {
        Row: {
          created_at: string
          created_by: string | null
          department_id: string | null
          end_time: string
          id: string
          institution_id: string
          notes: string | null
          shift_date: string
          shift_type: string
          staff_id: string
          start_time: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          department_id?: string | null
          end_time: string
          id?: string
          institution_id: string
          notes?: string | null
          shift_date: string
          shift_type?: string
          staff_id: string
          start_time: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          department_id?: string | null
          end_time?: string
          id?: string
          institution_id?: string
          notes?: string | null
          shift_date?: string
          shift_type?: string
          staff_id?: string
          start_time?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_shifts_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_shifts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_shifts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_shifts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "staff_shifts_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "institution_staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_shifts_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "institution_staff_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_types_config: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          label: string
          sort_order: number
          updated_at: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          sort_order?: number
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      stock_audit_lines: {
        Row: {
          batch_id: string
          book_quantity: number
          counted_at: string | null
          counted_by: string | null
          counted_quantity: number | null
          created_at: string
          id: string
          notes: string | null
          session_id: string
          variance: number | null
          variance_value: number | null
        }
        Insert: {
          batch_id: string
          book_quantity: number
          counted_at?: string | null
          counted_by?: string | null
          counted_quantity?: number | null
          created_at?: string
          id?: string
          notes?: string | null
          session_id: string
          variance?: number | null
          variance_value?: number | null
        }
        Update: {
          batch_id?: string
          book_quantity?: number
          counted_at?: string | null
          counted_by?: string | null
          counted_quantity?: number | null
          created_at?: string
          id?: string
          notes?: string | null
          session_id?: string
          variance?: number | null
          variance_value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_audit_lines_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "medicine_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_audit_lines_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "stock_audit_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_audit_sessions: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          id: string
          institution_id: string
          notes: string | null
          scope: string
          started_at: string
          started_by: string | null
          status: string
          submitted_at: string | null
          submitted_by: string | null
          title: string
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          id?: string
          institution_id: string
          notes?: string | null
          scope?: string
          started_at?: string
          started_by?: string | null
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          id?: string
          institution_id?: string
          notes?: string | null
          scope?: string
          started_at?: string
          started_by?: string | null
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_audit_sessions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_audit_sessions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_audit_sessions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      stock_writeoffs: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          batch_id: string | null
          batch_number: string | null
          cost_per_unit: number
          created_at: string
          id: string
          institution_id: string | null
          inventory_item_id: string | null
          inventory_table: string
          notes: string | null
          product_name: string
          quantity_written_off: number
          reason: string
          rejection_reason: string | null
          status: string
          total_loss: number | null
          written_off_at: string
          written_off_by: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          batch_id?: string | null
          batch_number?: string | null
          cost_per_unit?: number
          created_at?: string
          id?: string
          institution_id?: string | null
          inventory_item_id?: string | null
          inventory_table?: string
          notes?: string | null
          product_name: string
          quantity_written_off: number
          reason: string
          rejection_reason?: string | null
          status?: string
          total_loss?: number | null
          written_off_at?: string
          written_off_by?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          batch_id?: string | null
          batch_number?: string | null
          cost_per_unit?: number
          created_at?: string
          id?: string
          institution_id?: string | null
          inventory_item_id?: string | null
          inventory_table?: string
          notes?: string | null
          product_name?: string
          quantity_written_off?: number
          reason?: string
          rejection_reason?: string | null
          status?: string
          total_loss?: number | null
          written_off_at?: string
          written_off_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_writeoffs_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "medicine_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_writeoffs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_writeoffs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_writeoffs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          booking_fee: number | null
          created_at: string | null
          currency: string
          description: string | null
          features: Json
          highlight: boolean
          id: string
          is_active: boolean
          limits: Json | null
          max_beds: number | null
          max_doctors: number | null
          max_users: number | null
          name: string
          plan_type: string
          price_annual: number
          price_monthly: number
          slug: string
          sort_order: number
          target_audience: string
          updated_at: string | null
        }
        Insert: {
          booking_fee?: number | null
          created_at?: string | null
          currency?: string
          description?: string | null
          features?: Json
          highlight?: boolean
          id?: string
          is_active?: boolean
          limits?: Json | null
          max_beds?: number | null
          max_doctors?: number | null
          max_users?: number | null
          name: string
          plan_type?: string
          price_annual?: number
          price_monthly?: number
          slug: string
          sort_order?: number
          target_audience: string
          updated_at?: string | null
        }
        Update: {
          booking_fee?: number | null
          created_at?: string | null
          currency?: string
          description?: string | null
          features?: Json
          highlight?: boolean
          id?: string
          is_active?: boolean
          limits?: Json | null
          max_beds?: number | null
          max_doctors?: number | null
          max_users?: number | null
          name?: string
          plan_type?: string
          price_annual?: number
          price_monthly?: number
          slug?: string
          sort_order?: number
          target_audience?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      supplier_order_items: {
        Row: {
          id: string
          item_name: string
          notes: string | null
          order_id: string
          quantity: number
          total_cost: number
          unit_cost: number
        }
        Insert: {
          id?: string
          item_name: string
          notes?: string | null
          order_id: string
          quantity: number
          total_cost: number
          unit_cost: number
        }
        Update: {
          id?: string
          item_name?: string
          notes?: string | null
          order_id?: string
          quantity?: number
          total_cost?: number
          unit_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "supplier_order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "supplier_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_orders: {
        Row: {
          delivered_at: string | null
          expected_delivery_date: string | null
          id: string
          notes: string | null
          order_number: string
          ordered_at: string | null
          status: string | null
          supplier_id: string
          total_amount: number
        }
        Insert: {
          delivered_at?: string | null
          expected_delivery_date?: string | null
          id?: string
          notes?: string | null
          order_number: string
          ordered_at?: string | null
          status?: string | null
          supplier_id: string
          total_amount?: number
        }
        Update: {
          delivered_at?: string | null
          expected_delivery_date?: string | null
          id?: string
          notes?: string | null
          order_number?: string
          ordered_at?: string | null
          status?: string | null
          supplier_id?: string
          total_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "supplier_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "pharmacy_suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_performance: {
        Row: {
          created_at: string | null
          id: string
          institution_id: string | null
          last_review_date: string | null
          notes: string | null
          on_time_delivery_rate: number | null
          price_competitiveness: number | null
          quality_score: number | null
          rating: number | null
          supplier_id: string
          total_deliveries: number | null
          total_orders: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          institution_id?: string | null
          last_review_date?: string | null
          notes?: string | null
          on_time_delivery_rate?: number | null
          price_competitiveness?: number | null
          quality_score?: number | null
          rating?: number | null
          supplier_id: string
          total_deliveries?: number | null
          total_orders?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          institution_id?: string | null
          last_review_date?: string | null
          notes?: string | null
          on_time_delivery_rate?: number | null
          price_competitiveness?: number | null
          quality_score?: number | null
          rating?: number | null
          supplier_id?: string
          total_deliveries?: number | null
          total_orders?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_performance_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_performance_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_performance_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "supplier_performance_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string | null
          contact_person: string | null
          created_at: string
          email: string | null
          id: string
          institution_id: string
          is_active: boolean | null
          name: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          contact_person?: string | null
          created_at?: string
          email?: string | null
          id?: string
          institution_id: string
          is_active?: boolean | null
          name: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          contact_person?: string | null
          created_at?: string
          email?: string | null
          id?: string
          institution_id?: string
          is_active?: boolean | null
          name?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suppliers_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suppliers_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      support_ticket_messages: {
        Row: {
          created_at: string
          id: string
          message: string
          sender_id: string
          ticket_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          sender_id: string
          ticket_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          sender_id?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          category: string
          created_at: string
          created_by: string
          description: string
          id: string
          institution_id: string | null
          priority: string
          resolved_at: string | null
          status: string
          subject: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          category?: string
          created_at?: string
          created_by: string
          description: string
          id?: string
          institution_id?: string | null
          priority?: string
          resolved_at?: string | null
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          category?: string
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          institution_id?: string | null
          priority?: string
          resolved_at?: string | null
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      surgery_packages: {
        Row: {
          code: string
          components: Json
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          institution_id: string
          is_available: boolean
          margin: number
          margin_percent: number
          name: string
          package_price: number
          total_cost: number
          updated_at: string
        }
        Insert: {
          code: string
          components?: Json
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          institution_id: string
          is_available?: boolean
          margin?: number
          margin_percent?: number
          name: string
          package_price: number
          total_cost?: number
          updated_at?: string
        }
        Update: {
          code?: string
          components?: Json
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          institution_id?: string
          is_available?: boolean
          margin?: number
          margin_percent?: number
          name?: string
          package_price?: number
          total_cost?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "surgery_packages_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "surgery_packages_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "surgery_packages_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      symptom_categories: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      symptoms_diary: {
        Row: {
          created_at: string | null
          date: string
          id: string
          notes: string | null
          patient_id: string
          severity: string
          symptoms: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          date?: string
          id?: string
          notes?: string | null
          patient_id: string
          severity: string
          symptoms: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          date?: string
          id?: string
          notes?: string | null
          patient_id?: string
          severity?: string
          symptoms?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "symptoms_diary_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "symptoms_diary_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      tax_rates: {
        Row: {
          created_at: string | null
          description: string | null
          effective_date: string
          expiry_date: string | null
          id: string
          institution_id: string
          is_active: boolean | null
          tax_code: string
          tax_name: string
          tax_rate: number
          tax_type: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          effective_date: string
          expiry_date?: string | null
          id?: string
          institution_id: string
          is_active?: boolean | null
          tax_code: string
          tax_name: string
          tax_rate: number
          tax_type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          effective_date?: string
          expiry_date?: string | null
          id?: string
          institution_id?: string
          is_active?: boolean | null
          tax_code?: string
          tax_name?: string
          tax_rate?: number
          tax_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tax_rates_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_rates_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_rates_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      tax_templates: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          institution_id: string
          is_active: boolean
          is_default: boolean
          name: string
          rate_percent: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          institution_id: string
          is_active?: boolean
          is_default?: boolean
          name: string
          rate_percent?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          institution_id?: string
          is_active?: boolean
          is_default?: boolean
          name?: string
          rate_percent?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tax_templates_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_templates_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_templates_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      tax_transactions: {
        Row: {
          base_amount: number
          created_at: string | null
          description: string | null
          due_date: string | null
          id: string
          institution_id: string
          paid_at: string | null
          status: string | null
          tax_amount: number
          tax_rate_id: string | null
          transaction_date: string
          transaction_id: string | null
          transaction_type: string
        }
        Insert: {
          base_amount: number
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          institution_id: string
          paid_at?: string | null
          status?: string | null
          tax_amount: number
          tax_rate_id?: string | null
          transaction_date?: string
          transaction_id?: string | null
          transaction_type: string
        }
        Update: {
          base_amount?: number
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          institution_id?: string
          paid_at?: string | null
          status?: string | null
          tax_amount?: number
          tax_rate_id?: string | null
          transaction_date?: string
          transaction_id?: string | null
          transaction_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "tax_transactions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_transactions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_transactions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "tax_transactions_tax_rate_id_fkey"
            columns: ["tax_rate_id"]
            isOneToOne: false
            referencedRelation: "tax_rates"
            referencedColumns: ["id"]
          },
        ]
      }
      teaching_rotations: {
        Row: {
          created_at: string
          department: string | null
          end_date: string | null
          id: string
          institution_id: string
          start_date: string
          status: string
          student_id_number: string | null
          student_name: string
          supervisor_id: string | null
          university: string | null
        }
        Insert: {
          created_at?: string
          department?: string | null
          end_date?: string | null
          id?: string
          institution_id: string
          start_date: string
          status?: string
          student_id_number?: string | null
          student_name: string
          supervisor_id?: string | null
          university?: string | null
        }
        Update: {
          created_at?: string
          department?: string | null
          end_date?: string | null
          id?: string
          institution_id?: string
          start_date?: string
          status?: string
          student_id_number?: string | null
          student_name?: string
          supervisor_id?: string | null
          university?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teaching_rotations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_rotations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_rotations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "teaching_rotations_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_rotations_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      timesheet_entries: {
        Row: {
          created_at: string | null
          date: string
          description: string | null
          hours_worked: number
          id: string
          is_overtime: boolean | null
          project: string | null
          task: string | null
          timesheet_id: string
        }
        Insert: {
          created_at?: string | null
          date: string
          description?: string | null
          hours_worked: number
          id?: string
          is_overtime?: boolean | null
          project?: string | null
          task?: string | null
          timesheet_id: string
        }
        Update: {
          created_at?: string | null
          date?: string
          description?: string | null
          hours_worked?: number
          id?: string
          is_overtime?: boolean | null
          project?: string | null
          task?: string | null
          timesheet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "timesheet_entries_timesheet_id_fkey"
            columns: ["timesheet_id"]
            isOneToOne: false
            referencedRelation: "timesheets"
            referencedColumns: ["id"]
          },
        ]
      }
      timesheets: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string | null
          employee_id: string
          id: string
          overtime_hours: number
          period_end: string
          period_start: string
          regular_hours: number
          rejection_reason: string | null
          status: string | null
          submitted_at: string | null
          submitted_by: string | null
          total_hours: number
          updated_at: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          employee_id: string
          id?: string
          overtime_hours?: number
          period_end: string
          period_start: string
          regular_hours: number
          rejection_reason?: string | null
          status?: string | null
          submitted_at?: string | null
          submitted_by?: string | null
          total_hours: number
          updated_at?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          employee_id?: string
          id?: string
          overtime_hours?: number
          period_end?: string
          period_start?: string
          regular_hours?: number
          rejection_reason?: string | null
          status?: string | null
          submitted_at?: string | null
          submitted_by?: string | null
          total_hours?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "timesheets_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheets_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheets_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheets_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      training_enrollments: {
        Row: {
          certificate_url: string | null
          completion_date: string | null
          created_at: string | null
          employee_id: string
          enrollment_date: string
          feedback: string | null
          id: string
          score: number | null
          status: string | null
          training_session_id: string
          updated_at: string | null
        }
        Insert: {
          certificate_url?: string | null
          completion_date?: string | null
          created_at?: string | null
          employee_id: string
          enrollment_date?: string
          feedback?: string | null
          id?: string
          score?: number | null
          status?: string | null
          training_session_id: string
          updated_at?: string | null
        }
        Update: {
          certificate_url?: string | null
          completion_date?: string | null
          created_at?: string | null
          employee_id?: string
          enrollment_date?: string
          feedback?: string | null
          id?: string
          score?: number | null
          status?: string | null
          training_session_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "training_enrollments_training_session_id_fkey"
            columns: ["training_session_id"]
            isOneToOne: false
            referencedRelation: "training_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      training_programs: {
        Row: {
          cost: number | null
          created_at: string | null
          description: string | null
          duration_hours: number | null
          id: string
          institution_id: string
          is_active: boolean | null
          is_mandatory: boolean | null
          program_code: string
          program_name: string
          provider: string | null
          training_type: string | null
          updated_at: string | null
        }
        Insert: {
          cost?: number | null
          created_at?: string | null
          description?: string | null
          duration_hours?: number | null
          id?: string
          institution_id: string
          is_active?: boolean | null
          is_mandatory?: boolean | null
          program_code: string
          program_name: string
          provider?: string | null
          training_type?: string | null
          updated_at?: string | null
        }
        Update: {
          cost?: number | null
          created_at?: string | null
          description?: string | null
          duration_hours?: number | null
          id?: string
          institution_id?: string
          is_active?: boolean | null
          is_mandatory?: boolean | null
          program_code?: string
          program_name?: string
          provider?: string | null
          training_type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "training_programs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_programs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_programs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      training_sessions: {
        Row: {
          created_at: string | null
          end_date: string
          id: string
          instructor: string | null
          location: string | null
          max_participants: number | null
          session_name: string
          start_date: string
          status: string | null
          training_program_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          end_date: string
          id?: string
          instructor?: string | null
          location?: string | null
          max_participants?: number | null
          session_name: string
          start_date: string
          status?: string | null
          training_program_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          end_date?: string
          id?: string
          instructor?: string | null
          location?: string | null
          max_participants?: number | null
          session_name?: string
          start_date?: string
          status?: string | null
          training_program_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "training_sessions_training_program_id_fkey"
            columns: ["training_program_id"]
            isOneToOne: false
            referencedRelation: "training_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      triage_assessments: {
        Row: {
          allergies: string | null
          assessed_at: string
          assessed_by: string
          assessment_notes: string | null
          bleeding: boolean | null
          chief_complaint: string
          consciousness_level: string | null
          created_at: string
          current_medications: string | null
          disposition: string | null
          id: string
          institution_id: string
          mobility: string | null
          pain_level: number | null
          patient_id: string | null
          patient_name: string
          queue_token_id: string | null
          triage_level: Database["public"]["Enums"]["triage_level"]
          updated_at: string
          vital_signs: Json | null
        }
        Insert: {
          allergies?: string | null
          assessed_at?: string
          assessed_by: string
          assessment_notes?: string | null
          bleeding?: boolean | null
          chief_complaint: string
          consciousness_level?: string | null
          created_at?: string
          current_medications?: string | null
          disposition?: string | null
          id?: string
          institution_id: string
          mobility?: string | null
          pain_level?: number | null
          patient_id?: string | null
          patient_name: string
          queue_token_id?: string | null
          triage_level?: Database["public"]["Enums"]["triage_level"]
          updated_at?: string
          vital_signs?: Json | null
        }
        Update: {
          allergies?: string | null
          assessed_at?: string
          assessed_by?: string
          assessment_notes?: string | null
          bleeding?: boolean | null
          chief_complaint?: string
          consciousness_level?: string | null
          created_at?: string
          current_medications?: string | null
          disposition?: string | null
          id?: string
          institution_id?: string
          mobility?: string | null
          pain_level?: number | null
          patient_id?: string | null
          patient_name?: string
          queue_token_id?: string | null
          triage_level?: Database["public"]["Enums"]["triage_level"]
          updated_at?: string
          vital_signs?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "triage_assessments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "triage_assessments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "triage_assessments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "triage_assessments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "triage_assessments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "triage_assessments_queue_token_id_fkey"
            columns: ["queue_token_id"]
            isOneToOne: false
            referencedRelation: "queue_tokens"
            referencedColumns: ["id"]
          },
        ]
      }
      triage_levels_config: {
        Row: {
          color_class: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          label: string
          sort_order: number
          updated_at: string
          value: string
        }
        Insert: {
          color_class: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          label: string
          sort_order?: number
          updated_at?: string
          value: string
        }
        Update: {
          color_class?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      ui_config: {
        Row: {
          category: string
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean
          key: string
          value: string
        }
        Insert: {
          category: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          key: string
          value: string
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          key?: string
          value?: string
        }
        Relationships: []
      }
      user_badges: {
        Row: {
          badge_id: string
          earned_at: string | null
          id: string
          user_id: string
        }
        Insert: {
          badge_id: string
          earned_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          badge_id?: string
          earned_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_connections: {
        Row: {
          approved_at: string | null
          connection_type: string
          created_at: string | null
          id: string
          notes: string | null
          patient_id: string
          provider_id: string
          requested_at: string | null
          requested_by: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          approved_at?: string | null
          connection_type?: string
          created_at?: string | null
          id?: string
          notes?: string | null
          patient_id: string
          provider_id: string
          requested_at?: string | null
          requested_by?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          approved_at?: string | null
          connection_type?: string
          created_at?: string | null
          id?: string
          notes?: string | null
          patient_id?: string
          provider_id?: string
          requested_at?: string | null
          requested_by?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      user_events: {
        Row: {
          created_at: string | null
          event_data: Json | null
          event_type: string
          id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          event_data?: Json | null
          event_type: string
          id?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          event_data?: Json | null
          event_type?: string
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          granted_at: string | null
          granted_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          granted_at?: string | null
          granted_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          granted_at?: string | null
          granted_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_sessions: {
        Row: {
          created_at: string | null
          device_info: string | null
          expires_at: string
          id: string
          ip_address: unknown
          is_active: boolean | null
          last_activity: string | null
          location: string | null
          session_token: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          device_info?: string | null
          expires_at: string
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          last_activity?: string | null
          location?: string | null
          session_token: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          device_info?: string | null
          expires_at?: string
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          last_activity?: string | null
          location?: string | null
          session_token?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          accessibility_mode: boolean | null
          change_history: Json
          created_at: string | null
          date_format: string | null
          id: string
          language: string | null
          notifications_enabled: boolean | null
          setting_key: string | null
          status: string | null
          timezone: string | null
          updated_at: string | null
          user_id: string
          value: Json | null
        }
        Insert: {
          accessibility_mode?: boolean | null
          change_history?: Json
          created_at?: string | null
          date_format?: string | null
          id?: string
          language?: string | null
          notifications_enabled?: boolean | null
          setting_key?: string | null
          status?: string | null
          timezone?: string | null
          updated_at?: string | null
          user_id: string
          value?: Json | null
        }
        Update: {
          accessibility_mode?: boolean | null
          change_history?: Json
          created_at?: string | null
          date_format?: string | null
          id?: string
          language?: string | null
          notifications_enabled?: boolean | null
          setting_key?: string | null
          status?: string | null
          timezone?: string | null
          updated_at?: string | null
          user_id?: string
          value?: Json | null
        }
        Relationships: []
      }
      user_streaks: {
        Row: {
          current_streak: number | null
          last_activity: string | null
          longest_streak: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          current_streak?: number | null
          last_activity?: string | null
          longest_streak?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          current_streak?: number | null
          last_activity?: string | null
          longest_streak?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_subscriptions: {
        Row: {
          billing_cycle: string
          cancel_at_period_end: boolean | null
          cancelled_at: string | null
          created_at: string | null
          current_period_end: string
          current_period_start: string
          external_subscription_id: string | null
          id: string
          metadata: Json | null
          payment_method: string | null
          plan_id: string
          promo_code_id: string | null
          status: string
          trial_end: string | null
          trial_start: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          billing_cycle?: string
          cancel_at_period_end?: boolean | null
          cancelled_at?: string | null
          created_at?: string | null
          current_period_end: string
          current_period_start?: string
          external_subscription_id?: string | null
          id?: string
          metadata?: Json | null
          payment_method?: string | null
          plan_id: string
          promo_code_id?: string | null
          status?: string
          trial_end?: string | null
          trial_start?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          billing_cycle?: string
          cancel_at_period_end?: boolean | null
          cancelled_at?: string | null
          created_at?: string | null
          current_period_end?: string
          current_period_start?: string
          external_subscription_id?: string | null
          id?: string
          metadata?: Json | null
          payment_method?: string | null
          plan_id?: string
          promo_code_id?: string | null
          status?: string
          trial_end?: string | null
          trial_start?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_subscriptions_promo_code_id_fkey"
            columns: ["promo_code_id"]
            isOneToOne: false
            referencedRelation: "promo_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      user_two_factor: {
        Row: {
          backup_codes_remaining: number
          created_at: string | null
          enabled: boolean | null
          failed_attempts: number
          id: string
          locked_until: string | null
          updated_at: string | null
          user_id: string
          verified_at: string | null
        }
        Insert: {
          backup_codes_remaining?: number
          created_at?: string | null
          enabled?: boolean | null
          failed_attempts?: number
          id?: string
          locked_until?: string | null
          updated_at?: string | null
          user_id: string
          verified_at?: string | null
        }
        Update: {
          backup_codes_remaining?: number
          created_at?: string | null
          enabled?: boolean | null
          failed_attempts?: number
          id?: string
          locked_until?: string | null
          updated_at?: string | null
          user_id?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      user_two_factor_secrets: {
        Row: {
          backup_codes: string[]
          created_at: string
          secret: string
          updated_at: string
          user_id: string
        }
        Insert: {
          backup_codes?: string[]
          created_at?: string
          secret: string
          updated_at?: string
          user_id: string
        }
        Update: {
          backup_codes?: string[]
          created_at?: string
          secret?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_wallets: {
        Row: {
          balance: number
          created_at: string
          currency: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          created_at?: string
          currency?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          currency?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      vaccination_records: {
        Row: {
          administered_by: string | null
          administered_date: string
          batch_number: string | null
          created_at: string | null
          dose_number: number
          id: string
          next_due_date: string | null
          notes: string | null
          patient_id: string
          vaccine_name: string
        }
        Insert: {
          administered_by?: string | null
          administered_date: string
          batch_number?: string | null
          created_at?: string | null
          dose_number: number
          id?: string
          next_due_date?: string | null
          notes?: string | null
          patient_id: string
          vaccine_name: string
        }
        Update: {
          administered_by?: string | null
          administered_date?: string
          batch_number?: string | null
          created_at?: string | null
          dose_number?: number
          id?: string
          next_due_date?: string | null
          notes?: string | null
          patient_id?: string
          vaccine_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "vaccination_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vaccination_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      vaccination_schedule: {
        Row: {
          country_code: string | null
          created_at: string | null
          dose_number: number
          due_age_days: number
          due_age_label: string
          id: string
          is_active: boolean | null
          notes: string | null
          schedule_key: string
          vaccine_name: string
        }
        Insert: {
          country_code?: string | null
          created_at?: string | null
          dose_number: number
          due_age_days: number
          due_age_label: string
          id?: string
          is_active?: boolean | null
          notes?: string | null
          schedule_key: string
          vaccine_name: string
        }
        Update: {
          country_code?: string | null
          created_at?: string | null
          dose_number?: number
          due_age_days?: number
          due_age_label?: string
          id?: string
          is_active?: boolean | null
          notes?: string | null
          schedule_key?: string
          vaccine_name?: string
        }
        Relationships: []
      }
      video_consultations: {
        Row: {
          appointment_id: string | null
          created_at: string | null
          id: string
          meeting_url: string | null
          network_optimized: boolean
          notes: string | null
          patient_id: string
          provider_id: string
          recording_enabled: boolean
          scheduled_end: string
          scheduled_start: string
          service_code: string | null
          status: string
          tv_mode: boolean
        }
        Insert: {
          appointment_id?: string | null
          created_at?: string | null
          id?: string
          meeting_url?: string | null
          network_optimized?: boolean
          notes?: string | null
          patient_id: string
          provider_id: string
          recording_enabled?: boolean
          scheduled_end: string
          scheduled_start: string
          service_code?: string | null
          status: string
          tv_mode?: boolean
        }
        Update: {
          appointment_id?: string | null
          created_at?: string | null
          id?: string
          meeting_url?: string | null
          network_optimized?: boolean
          notes?: string | null
          patient_id?: string
          provider_id?: string
          recording_enabled?: boolean
          scheduled_end?: string
          scheduled_start?: string
          service_code?: string | null
          status?: string
          tv_mode?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "video_consultations_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_consultations_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_consultations_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_consultations_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_consultations_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      voice_calls: {
        Row: {
          answered_at: string | null
          callee_id: string
          caller_id: string
          created_at: string
          duration_seconds: number | null
          ended_at: string | null
          id: string
          started_at: string
          status: string
        }
        Insert: {
          answered_at?: string | null
          callee_id: string
          caller_id: string
          created_at?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          started_at?: string
          status?: string
        }
        Update: {
          answered_at?: string | null
          callee_id?: string
          caller_id?: string
          created_at?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          started_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "voice_calls_callee_id_fkey"
            columns: ["callee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voice_calls_callee_id_fkey"
            columns: ["callee_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voice_calls_caller_id_fkey"
            columns: ["caller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voice_calls_caller_id_fkey"
            columns: ["caller_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      visit_packages: {
        Row: {
          code: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          institution_id: string
          is_available: boolean
          name: string
          package_price: number
          service_type: string
          single_visit_price: number | null
          total_visits: number
          updated_at: string
          validity_days: number | null
        }
        Insert: {
          code: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          institution_id: string
          is_available?: boolean
          name: string
          package_price: number
          service_type: string
          single_visit_price?: number | null
          total_visits: number
          updated_at?: string
          validity_days?: number | null
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          institution_id?: string
          is_available?: boolean
          name?: string
          package_price?: number
          service_type?: string
          single_visit_price?: number | null
          total_visits?: number
          updated_at?: string
          validity_days?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "visit_packages_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_packages_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_packages_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      vital_signs: {
        Row: {
          blood_glucose: number | null
          blood_pressure_diastolic: number | null
          blood_pressure_systolic: number | null
          device_id: string | null
          heart_rate: number | null
          id: string
          institution_id: string | null
          metadata: Json | null
          oxygen_saturation: number | null
          recorded_at: string | null
          respiratory_rate: number | null
          temperature: number | null
          user_id: string
          weight: number | null
        }
        Insert: {
          blood_glucose?: number | null
          blood_pressure_diastolic?: number | null
          blood_pressure_systolic?: number | null
          device_id?: string | null
          heart_rate?: number | null
          id?: string
          institution_id?: string | null
          metadata?: Json | null
          oxygen_saturation?: number | null
          recorded_at?: string | null
          respiratory_rate?: number | null
          temperature?: number | null
          user_id: string
          weight?: number | null
        }
        Update: {
          blood_glucose?: number | null
          blood_pressure_diastolic?: number | null
          blood_pressure_systolic?: number | null
          device_id?: string | null
          heart_rate?: number | null
          id?: string
          institution_id?: string | null
          metadata?: Json | null
          oxygen_saturation?: number | null
          recorded_at?: string | null
          respiratory_rate?: number | null
          temperature?: number | null
          user_id?: string
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vital_signs_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "iot_devices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vital_signs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vital_signs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vital_signs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      vsdc_operation_logs: {
        Row: {
          completed_at: string | null
          created_at: string | null
          duration_ms: number | null
          error_message: string | null
          id: string
          institution_id: string
          operation_status: string
          operation_type: string
          performed_by: string | null
          request_payload: Json | null
          response_payload: Json | null
          started_at: string | null
        }
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          duration_ms?: number | null
          error_message?: string | null
          id?: string
          institution_id: string
          operation_status: string
          operation_type: string
          performed_by?: string | null
          request_payload?: Json | null
          response_payload?: Json | null
          started_at?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          duration_ms?: number | null
          error_message?: string | null
          id?: string
          institution_id?: string
          operation_status?: string
          operation_type?: string
          performed_by?: string | null
          request_payload?: Json | null
          response_payload?: Json | null
          started_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vsdc_operation_logs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vsdc_operation_logs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vsdc_operation_logs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          amount: number
          balance_after: number
          created_at: string
          created_by: string
          description: string | null
          gateway_ref: string | null
          id: string
          payment_id: string | null
          transaction_type: string
          wallet_id: string
        }
        Insert: {
          amount: number
          balance_after: number
          created_at?: string
          created_by?: string
          description?: string | null
          gateway_ref?: string | null
          id?: string
          payment_id?: string | null
          transaction_type: string
          wallet_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string
          created_by?: string
          description?: string | null
          gateway_ref?: string | null
          id?: string
          payment_id?: string | null
          transaction_type?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "user_wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      ward_beds: {
        Row: {
          admitted_at: string | null
          bed_number: string
          bed_type: string
          created_at: string
          id: string
          institution_id: string
          patient_id: string | null
          status: string
          ward_name: string
        }
        Insert: {
          admitted_at?: string | null
          bed_number: string
          bed_type?: string
          created_at?: string
          id?: string
          institution_id: string
          patient_id?: string | null
          status?: string
          ward_name: string
        }
        Update: {
          admitted_at?: string | null
          bed_number?: string
          bed_type?: string
          created_at?: string
          id?: string
          institution_id?: string
          patient_id?: string | null
          status?: string
          ward_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "ward_beds_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ward_beds_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ward_beds_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "ward_beds_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ward_beds_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      ward_transfers: {
        Row: {
          created_at: string
          from_bed_id: string | null
          from_ward: string | null
          id: string
          institution_id: string
          patient_id: string
          reason: string | null
          to_bed_id: string | null
          to_ward: string
          transfer_date: string
          transferred_by: string | null
        }
        Insert: {
          created_at?: string
          from_bed_id?: string | null
          from_ward?: string | null
          id?: string
          institution_id: string
          patient_id: string
          reason?: string | null
          to_bed_id?: string | null
          to_ward: string
          transfer_date?: string
          transferred_by?: string | null
        }
        Update: {
          created_at?: string
          from_bed_id?: string | null
          from_ward?: string | null
          id?: string
          institution_id?: string
          patient_id?: string
          reason?: string | null
          to_bed_id?: string | null
          to_ward?: string
          transfer_date?: string
          transferred_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ward_transfers_from_bed_id_fkey"
            columns: ["from_bed_id"]
            isOneToOne: false
            referencedRelation: "ward_beds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ward_transfers_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ward_transfers_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ward_transfers_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "ward_transfers_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ward_transfers_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ward_transfers_to_bed_id_fkey"
            columns: ["to_bed_id"]
            isOneToOne: false
            referencedRelation: "ward_beds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ward_transfers_transferred_by_fkey"
            columns: ["transferred_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ward_transfers_transferred_by_fkey"
            columns: ["transferred_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      wholesale_orders: {
        Row: {
          buyer_institution_id: string
          created_at: string
          id: string
          items: Json
          notes: string | null
          order_number: string
          ordered_by: string
          seller_pharmacy_id: string
          status: string
          total_amount: number
          updated_at: string
        }
        Insert: {
          buyer_institution_id: string
          created_at?: string
          id?: string
          items?: Json
          notes?: string | null
          order_number: string
          ordered_by: string
          seller_pharmacy_id: string
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Update: {
          buyer_institution_id?: string
          created_at?: string
          id?: string
          items?: Json
          notes?: string | null
          order_number?: string
          ordered_by?: string
          seller_pharmacy_id?: string
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wholesale_orders_buyer_institution_id_fkey"
            columns: ["buyer_institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wholesale_orders_buyer_institution_id_fkey"
            columns: ["buyer_institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wholesale_orders_buyer_institution_id_fkey"
            columns: ["buyer_institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "wholesale_orders_seller_pharmacy_id_fkey"
            columns: ["seller_pharmacy_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wholesale_orders_seller_pharmacy_id_fkey"
            columns: ["seller_pharmacy_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wholesale_orders_seller_pharmacy_id_fkey"
            columns: ["seller_pharmacy_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      wholesale_price_tiers: {
        Row: {
          created_at: string
          id: string
          inventory_id: string | null
          min_quantity: number
          pharmacy_id: string
          product_name: string
          unit_price: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          inventory_id?: string | null
          min_quantity?: number
          pharmacy_id: string
          product_name: string
          unit_price: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          inventory_id?: string | null
          min_quantity?: number
          pharmacy_id?: string
          product_name?: string
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wholesale_price_tiers_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "pharmacy_inventory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wholesale_price_tiers_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wholesale_price_tiers_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wholesale_price_tiers_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      withdrawal_requests: {
        Row: {
          admin_note: string | null
          amount: number
          created_at: string
          currency: string
          decided_at: string | null
          decided_by: string | null
          id: string
          paid_at: string | null
          payout_details: Json
          payout_method: string
          provider_id: string
          status: string
          updated_at: string
        }
        Insert: {
          admin_note?: string | null
          amount: number
          created_at?: string
          currency?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          paid_at?: string | null
          payout_details: Json
          payout_method: string
          provider_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          amount?: number
          created_at?: string
          currency?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          paid_at?: string | null
          payout_details?: Json
          payout_method?: string
          provider_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      work_orders: {
        Row: {
          actual_cost: number | null
          asset_id: string | null
          assigned_to: string | null
          assigned_to_name: string | null
          category: string
          completed_at: string | null
          created_at: string | null
          description: string | null
          due_date: string | null
          estimated_cost: number | null
          id: string
          institution_id: string
          location: string | null
          priority: string
          reported_by: string | null
          resolution_notes: string | null
          started_at: string | null
          status: string
          title: string
          updated_at: string | null
        }
        Insert: {
          actual_cost?: number | null
          asset_id?: string | null
          assigned_to?: string | null
          assigned_to_name?: string | null
          category?: string
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          estimated_cost?: number | null
          id?: string
          institution_id: string
          location?: string | null
          priority?: string
          reported_by?: string | null
          resolution_notes?: string | null
          started_at?: string | null
          status?: string
          title: string
          updated_at?: string | null
        }
        Update: {
          actual_cost?: number | null
          asset_id?: string | null
          assigned_to?: string | null
          assigned_to_name?: string | null
          category?: string
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          estimated_cost?: number | null
          id?: string
          institution_id?: string
          location?: string | null
          priority?: string
          reported_by?: string | null
          resolution_notes?: string | null
          started_at?: string | null
          status?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "work_orders_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "asset_register"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_orders_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "shareable_equipment"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_orders_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      zambia_health_regulations: {
        Row: {
          compliance_requirement: string | null
          compliance_requirements: Json | null
          created_at: string | null
          description: string | null
          documentation_requirements: Json | null
          effective_date: string
          id: string
          inspection_frequency: string | null
          is_active: boolean | null
          penalty_structure: Json | null
          regulation_category: string
          regulation_code: string
          regulation_name: string
          updated_at: string | null
        }
        Insert: {
          compliance_requirement?: string | null
          compliance_requirements?: Json | null
          created_at?: string | null
          description?: string | null
          documentation_requirements?: Json | null
          effective_date: string
          id?: string
          inspection_frequency?: string | null
          is_active?: boolean | null
          penalty_structure?: Json | null
          regulation_category: string
          regulation_code: string
          regulation_name: string
          updated_at?: string | null
        }
        Update: {
          compliance_requirement?: string | null
          compliance_requirements?: Json | null
          created_at?: string | null
          description?: string | null
          documentation_requirements?: Json | null
          effective_date?: string
          id?: string
          inspection_frequency?: string | null
          is_active?: boolean | null
          penalty_structure?: Json | null
          regulation_category?: string
          regulation_code?: string
          regulation_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      zambia_medical_council_config: {
        Row: {
          compliance_status: string | null
          council_registration_number: string | null
          created_at: string | null
          facility_standards_compliance: Json | null
          id: string
          inspection_date: string | null
          institution_id: string | null
          last_audit_date: string | null
          license_expiry_date: string | null
          next_audit_date: string | null
          required_documentation: Json | null
          staff_licensing_requirements: Json | null
          updated_at: string | null
        }
        Insert: {
          compliance_status?: string | null
          council_registration_number?: string | null
          created_at?: string | null
          facility_standards_compliance?: Json | null
          id?: string
          inspection_date?: string | null
          institution_id?: string | null
          last_audit_date?: string | null
          license_expiry_date?: string | null
          next_audit_date?: string | null
          required_documentation?: Json | null
          staff_licensing_requirements?: Json | null
          updated_at?: string | null
        }
        Update: {
          compliance_status?: string | null
          council_registration_number?: string | null
          created_at?: string | null
          facility_standards_compliance?: Json | null
          id?: string
          inspection_date?: string | null
          institution_id?: string | null
          last_audit_date?: string | null
          license_expiry_date?: string | null
          next_audit_date?: string | null
          required_documentation?: Json | null
          staff_licensing_requirements?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "zambia_medical_council_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zambia_medical_council_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zambia_medical_council_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      zambia_nhima_config: {
        Row: {
          created_at: string | null
          id: string
          institution_id: string
          is_nhima_accredited: boolean
          nhima_accreditation_number: string | null
          nhima_claim_processing_days: number
          nhima_claim_submission_method: string
          nhima_co_payment_percentage: number
          nhima_excluded_services: Json | null
          nhima_facility_type: string | null
          nhima_provider_code: string | null
          nhima_reporting_requirements: Json | null
          nhima_service_tariff_version: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          institution_id: string
          is_nhima_accredited?: boolean
          nhima_accreditation_number?: string | null
          nhima_claim_processing_days?: number
          nhima_claim_submission_method?: string
          nhima_co_payment_percentage?: number
          nhima_excluded_services?: Json | null
          nhima_facility_type?: string | null
          nhima_provider_code?: string | null
          nhima_reporting_requirements?: Json | null
          nhima_service_tariff_version?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          institution_id?: string
          is_nhima_accredited?: boolean
          nhima_accreditation_number?: string | null
          nhima_claim_processing_days?: number
          nhima_claim_submission_method?: string
          nhima_co_payment_percentage?: number
          nhima_excluded_services?: Json | null
          nhima_facility_type?: string | null
          nhima_provider_code?: string | null
          nhima_reporting_requirements?: Json | null
          nhima_service_tariff_version?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "zambia_nhima_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zambia_nhima_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zambia_nhima_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      zambia_nhis_config: {
        Row: {
          created_at: string | null
          id: string
          institution_id: string | null
          is_nhis_accredited: boolean | null
          nhis_accreditation_number: string | null
          nhis_claim_processing_days: number | null
          nhis_claim_submission_method: string | null
          nhis_co_payment_percentage: number | null
          nhis_excluded_services: Json | null
          nhis_facility_type: string | null
          nhis_provider_code: string | null
          nhis_reporting_requirements: Json | null
          nhis_service_tariff_version: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          institution_id?: string | null
          is_nhis_accredited?: boolean | null
          nhis_accreditation_number?: string | null
          nhis_claim_processing_days?: number | null
          nhis_claim_submission_method?: string | null
          nhis_co_payment_percentage?: number | null
          nhis_excluded_services?: Json | null
          nhis_facility_type?: string | null
          nhis_provider_code?: string | null
          nhis_reporting_requirements?: Json | null
          nhis_service_tariff_version?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          institution_id?: string | null
          is_nhis_accredited?: boolean | null
          nhis_accreditation_number?: string | null
          nhis_claim_processing_days?: number | null
          nhis_claim_submission_method?: string | null
          nhis_co_payment_percentage?: number | null
          nhis_excluded_services?: Json | null
          nhis_facility_type?: string | null
          nhis_provider_code?: string | null
          nhis_reporting_requirements?: Json | null
          nhis_service_tariff_version?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "zambia_nhis_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zambia_nhis_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zambia_nhis_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      zambia_tax_config: {
        Row: {
          created_at: string | null
          id: string
          institution_id: string | null
          last_filing_date: string | null
          next_filing_date: string | null
          paye_configured: boolean | null
          requires_ecfd_system: boolean | null
          tax_account_number: string | null
          tax_compliance_status: string | null
          turnover_tax_threshold: number | null
          updated_at: string | null
          vat_rate: number | null
          vat_registration_number: string | null
          withholding_tax_rate: number | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          institution_id?: string | null
          last_filing_date?: string | null
          next_filing_date?: string | null
          paye_configured?: boolean | null
          requires_ecfd_system?: boolean | null
          tax_account_number?: string | null
          tax_compliance_status?: string | null
          turnover_tax_threshold?: number | null
          updated_at?: string | null
          vat_rate?: number | null
          vat_registration_number?: string | null
          withholding_tax_rate?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          institution_id?: string | null
          last_filing_date?: string | null
          next_filing_date?: string | null
          paye_configured?: boolean | null
          requires_ecfd_system?: boolean | null
          tax_account_number?: string | null
          tax_compliance_status?: string | null
          turnover_tax_threshold?: number | null
          updated_at?: string | null
          vat_rate?: number | null
          vat_registration_number?: string | null
          withholding_tax_rate?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "zambia_tax_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zambia_tax_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zambia_tax_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      zra_smart_invoice_config: {
        Row: {
          api_key: string | null
          auto_sync_enabled: boolean
          business_name: string
          contact_email: string
          contact_phone: string
          created_at: string | null
          failed_syncs: number
          id: string
          institution_id: string
          last_sync_at: string | null
          last_sync_status: string
          middleware_provider: string
          sis_enabled: boolean
          sync_frequency: string
          total_invoices_synced: number
          tpin: string
          updated_at: string | null
        }
        Insert: {
          api_key?: string | null
          auto_sync_enabled?: boolean
          business_name: string
          contact_email: string
          contact_phone: string
          created_at?: string | null
          failed_syncs?: number
          id?: string
          institution_id: string
          last_sync_at?: string | null
          last_sync_status?: string
          middleware_provider?: string
          sis_enabled?: boolean
          sync_frequency?: string
          total_invoices_synced?: number
          tpin: string
          updated_at?: string | null
        }
        Update: {
          api_key?: string | null
          auto_sync_enabled?: boolean
          business_name?: string
          contact_email?: string
          contact_phone?: string
          created_at?: string | null
          failed_syncs?: number
          id?: string
          institution_id?: string
          last_sync_at?: string | null
          last_sync_status?: string
          middleware_provider?: string
          sis_enabled?: boolean
          sync_frequency?: string
          total_invoices_synced?: number
          tpin?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "zra_smart_invoice_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zra_smart_invoice_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zra_smart_invoice_config_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      zra_tax_rates: {
        Row: {
          applies_to: string[] | null
          created_at: string | null
          effective_from: string
          effective_to: string | null
          id: string
          is_active: boolean
          is_standard_rate: boolean
          rate_percentage: number
          tax_code: string
          tax_name: string
          updated_at: string | null
        }
        Insert: {
          applies_to?: string[] | null
          created_at?: string | null
          effective_from: string
          effective_to?: string | null
          id?: string
          is_active?: boolean
          is_standard_rate?: boolean
          rate_percentage: number
          tax_code: string
          tax_name: string
          updated_at?: string | null
        }
        Update: {
          applies_to?: string[] | null
          created_at?: string | null
          effective_from?: string
          effective_to?: string | null
          id?: string
          is_active?: boolean
          is_standard_rate?: boolean
          rate_percentage?: number
          tax_code?: string
          tax_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      institution_comprehensive_view: {
        Row: {
          auto_lock_threshold: number | null
          city: string | null
          council_status: string | null
          country: string | null
          currency: string | null
          department_count: number | null
          id: string | null
          is_verified: boolean | null
          name: string | null
          nhis_code: string | null
          staff_count: number | null
          tax_status: string | null
          type: Database["public"]["Enums"]["healthcare_provider_type"] | null
        }
        Relationships: []
      }
      institution_staff_directory: {
        Row: {
          department: string | null
          hired_date: string | null
          id: string | null
          institution_id: string | null
          is_active: boolean | null
          provider_id: string | null
          role: string | null
          specialty: string | null
          start_date: string | null
        }
        Insert: {
          department?: string | null
          hired_date?: string | null
          id?: string | null
          institution_id?: string | null
          is_active?: boolean | null
          provider_id?: string | null
          role?: string | null
          specialty?: string | null
          start_date?: string | null
        }
        Update: {
          department?: string | null
          hired_date?: string | null
          id?: string | null
          institution_id?: string | null
          is_active?: boolean | null
          provider_id?: string | null
          role?: string | null
          specialty?: string | null
          start_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_staff_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_staff_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_staff_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "institution_staff_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_staff_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_status_enhanced_view: {
        Row: {
          expiry_date: string | null
          expiry_status: string | null
          id: string | null
          institution_id: string | null
          institution_name: string | null
          medication_name: string | null
          minimum_stock_level: number | null
          on_time_delivery_rate: number | null
          quantity_available: number | null
          stock_status: string | null
          supplier_rating: number | null
        }
        Relationships: [
          {
            foreignKeyName: "medication_inventory_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_inventory_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_inventory_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      lab_results_patient_view: {
        Row: {
          created_at: string | null
          document_url: string | null
          id: string | null
          is_abnormal: boolean | null
          notes: string | null
          patient_id: string | null
          reference_range: string | null
          request_id: string | null
          result_value: string | null
          test_date: string | null
          test_id: string | null
          test_name: string | null
          unit: string | null
          verified_at: string | null
        }
        Insert: {
          created_at?: string | null
          document_url?: never
          id?: string | null
          is_abnormal?: never
          notes?: never
          patient_id?: string | null
          reference_range?: string | null
          request_id?: string | null
          result_value?: never
          test_date?: string | null
          test_id?: string | null
          test_name?: string | null
          unit?: string | null
          verified_at?: string | null
        }
        Update: {
          created_at?: string | null
          document_url?: never
          id?: string | null
          is_abnormal?: never
          notes?: never
          patient_id?: string | null
          reference_range?: string | null
          request_id?: string | null
          result_value?: never
          test_date?: string | null
          test_id?: string | null
          test_name?: string | null
          unit?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lab_results_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_results_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_results_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "lab_tests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_results_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "lab_tests_patient_view"
            referencedColumns: ["id"]
          },
        ]
      }
      lab_tests_patient_view: {
        Row: {
          admission_id: string | null
          balance: number | null
          created_at: string | null
          entered_by: string | null
          external_referrer_facility: string | null
          external_referrer_name: string | null
          id: string | null
          institution_id: string | null
          insurance_claim_id: string | null
          lab_id: string | null
          notes: string | null
          order_source: string | null
          ordered_by: string | null
          patient_id: string | null
          payment_status: string | null
          performed_by: string | null
          price: number | null
          priority: string | null
          result: Json | null
          result_summary: string | null
          results_date: string | null
          sample_collected_at: string | null
          sample_type: string | null
          status: string | null
          test_category: string | null
          test_number: string | null
          test_type: string | null
          total_amount: number | null
          updated_at: string | null
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          admission_id?: string | null
          balance?: number | null
          created_at?: string | null
          entered_by?: string | null
          external_referrer_facility?: string | null
          external_referrer_name?: string | null
          id?: string | null
          institution_id?: string | null
          insurance_claim_id?: string | null
          lab_id?: string | null
          notes?: string | null
          order_source?: string | null
          ordered_by?: string | null
          patient_id?: string | null
          payment_status?: string | null
          performed_by?: string | null
          price?: number | null
          priority?: string | null
          result?: never
          result_summary?: never
          results_date?: string | null
          sample_collected_at?: string | null
          sample_type?: string | null
          status?: string | null
          test_category?: string | null
          test_number?: string | null
          test_type?: string | null
          total_amount?: number | null
          updated_at?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          admission_id?: string | null
          balance?: number | null
          created_at?: string | null
          entered_by?: string | null
          external_referrer_facility?: string | null
          external_referrer_name?: string | null
          id?: string | null
          institution_id?: string | null
          insurance_claim_id?: string | null
          lab_id?: string | null
          notes?: string | null
          order_source?: string | null
          ordered_by?: string | null
          patient_id?: string | null
          payment_status?: string | null
          performed_by?: string | null
          price?: number | null
          priority?: string | null
          result?: never
          result_summary?: never
          results_date?: string | null
          sample_collected_at?: string | null
          sample_type?: string | null
          status?: string | null
          test_category?: string | null
          test_number?: string | null
          test_type?: string | null
          total_amount?: number | null
          updated_at?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lab_tests_admission_id_fkey"
            columns: ["admission_id"]
            isOneToOne: false
            referencedRelation: "hospital_admissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_entered_by_fkey"
            columns: ["entered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_entered_by_fkey"
            columns: ["entered_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "lab_tests_insurance_claim_id_fkey"
            columns: ["insurance_claim_id"]
            isOneToOne: false
            referencedRelation: "insurance_verifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_lab_id_fkey"
            columns: ["lab_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_lab_id_fkey"
            columns: ["lab_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_lab_id_fkey"
            columns: ["lab_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
          {
            foreignKeyName: "lab_tests_ordered_by_fkey"
            columns: ["ordered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_ordered_by_fkey"
            columns: ["ordered_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_tests_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "provider_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_applications: {
        Row: {
          applicant_id: string | null
          applicant_name: string | null
          application_type: string | null
          documents_url: string[] | null
          email: string | null
          id: string | null
          phone: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string | null
          submitted_date: string | null
        }
        Relationships: []
      }
      pharmacy_stock_valuation: {
        Row: {
          batch_count: number | null
          earliest_expiry: string | null
          institution_id: string | null
          inventory_item_id: string | null
          inventory_table: string | null
          product_name: string | null
          stock_value: number | null
          total_units: number | null
        }
        Relationships: [
          {
            foreignKeyName: "medicine_batches_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medicine_batches_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medicine_batches_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      pharmacy_writeoff_summary: {
        Row: {
          institution_id: string | null
          month: string | null
          reason: string | null
          status: string | null
          total_loss: number | null
          writeoff_count: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_writeoffs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_writeoffs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_writeoffs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      provider_directory: {
        Row: {
          accepted_insurances: string[] | null
          accepting_patients: boolean | null
          accepts_insurance: boolean | null
          affiliated_hospitals: string[] | null
          appointment_types: string[] | null
          availability_schedule: Json | null
          avatar_url: string | null
          board_certifications: string[] | null
          city: string | null
          consultation_fee_max: number | null
          consultation_fee_min: number | null
          first_name: string | null
          graduation_year: number | null
          home_visits_available: boolean | null
          id: string | null
          insurance_providers_accepted: string[] | null
          is_verified: boolean | null
          languages_spoken: string[] | null
          last_name: string | null
          location: string | null
          medical_school: string | null
          primary_practice_location: string | null
          provider_type:
            | Database["public"]["Enums"]["healthcare_provider_type"]
            | null
          rating: number | null
          reviews_count: number | null
          role: Database["public"]["Enums"]["user_role"] | null
          specialty: string | null
          state: string | null
          subspecialties: string[] | null
          telemedicine_available: boolean | null
          typical_wait_time: string | null
          years_experience: number | null
        }
        Insert: {
          accepted_insurances?: string[] | null
          accepting_patients?: boolean | null
          accepts_insurance?: boolean | null
          affiliated_hospitals?: string[] | null
          appointment_types?: string[] | null
          availability_schedule?: Json | null
          avatar_url?: string | null
          board_certifications?: string[] | null
          city?: string | null
          consultation_fee_max?: number | null
          consultation_fee_min?: number | null
          first_name?: string | null
          graduation_year?: number | null
          home_visits_available?: boolean | null
          id?: string | null
          insurance_providers_accepted?: string[] | null
          is_verified?: boolean | null
          languages_spoken?: string[] | null
          last_name?: string | null
          location?: string | null
          medical_school?: string | null
          primary_practice_location?: string | null
          provider_type?:
            | Database["public"]["Enums"]["healthcare_provider_type"]
            | null
          rating?: number | null
          reviews_count?: number | null
          role?: Database["public"]["Enums"]["user_role"] | null
          specialty?: string | null
          state?: string | null
          subspecialties?: string[] | null
          telemedicine_available?: boolean | null
          typical_wait_time?: string | null
          years_experience?: number | null
        }
        Update: {
          accepted_insurances?: string[] | null
          accepting_patients?: boolean | null
          accepts_insurance?: boolean | null
          affiliated_hospitals?: string[] | null
          appointment_types?: string[] | null
          availability_schedule?: Json | null
          avatar_url?: string | null
          board_certifications?: string[] | null
          city?: string | null
          consultation_fee_max?: number | null
          consultation_fee_min?: number | null
          first_name?: string | null
          graduation_year?: number | null
          home_visits_available?: boolean | null
          id?: string | null
          insurance_providers_accepted?: string[] | null
          is_verified?: boolean | null
          languages_spoken?: string[] | null
          last_name?: string | null
          location?: string | null
          medical_school?: string | null
          primary_practice_location?: string | null
          provider_type?:
            | Database["public"]["Enums"]["healthcare_provider_type"]
            | null
          rating?: number | null
          reviews_count?: number | null
          role?: Database["public"]["Enums"]["user_role"] | null
          specialty?: string | null
          state?: string | null
          subspecialties?: string[] | null
          telemedicine_available?: boolean | null
          typical_wait_time?: string | null
          years_experience?: number | null
        }
        Relationships: []
      }
      revenue_leakage_summary_view: {
        Row: {
          flagged_transactions: number | null
          institution_id: string | null
          institution_name: string | null
          pending_reviews: number | null
          price_discrepancies: number | null
          total_discrepancy_amount: number | null
          total_flagged_amount: number | null
          total_pending_amount: number | null
        }
        Relationships: []
      }
      shareable_equipment: {
        Row: {
          asset_name: string | null
          asset_tag: string | null
          category: string | null
          condition: string | null
          id: string | null
          institution_city: string | null
          institution_id: string | null
          institution_name: string | null
          is_shareable: boolean | null
          location: string | null
          manufacturer: string | null
          model_number: string | null
          next_maintenance_date: string | null
          share_rate: number | null
          share_terms: string | null
          status: string | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asset_register_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "healthcare_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_register_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institution_comprehensive_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_register_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "revenue_leakage_summary_view"
            referencedColumns: ["institution_id"]
          },
        ]
      }
      user_two_factor_status: {
        Row: {
          created_at: string | null
          enabled: boolean | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          enabled?: boolean | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          enabled?: boolean | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      accept_staff_invitation: { Args: { _token: string }; Returns: Json }
      admin_delete_user_counts: {
        Args: { p_detach?: Json; p_steps: Json; p_target: string }
        Returns: {
          action: string
          row_count: number
          table_name: string
        }[]
      }
      admin_delete_user_discover: {
        Args: never
        Returns: {
          column_name: string
          delete_rule: string
          is_nullable: boolean
          ref_column: string
          ref_schema: string
          ref_table: string
          table_name: string
          table_schema: string
        }[]
      }
      admin_delete_user_execute: {
        Args: {
          p_actor: string
          p_detach: Json
          p_steps: Json
          p_target: string
          p_target_email: string
        }
        Returns: Json
      }
      admission_segment_nights_due: {
        Args: { p_segment_id: string }
        Returns: number
      }
      ai_rate_limit_hit: {
        Args: {
          p_function_name: string
          p_limit: number
          p_user_id: string
          p_window_seconds: number
        }
        Returns: boolean
      }
      apply_drug_stock_movement: {
        Args: {
          p_item_id: string
          p_movement_type: string
          p_quantity: number
          p_reason?: string
        }
        Returns: string
      }
      appointment_actor_has_clinical_role: {
        Args: {
          p_appointment_institution: string
          p_appointment_provider: string
        }
        Returns: boolean
      }
      approve_prescription_refill: {
        Args: { p_provider_note?: string; p_refill_id: string }
        Returns: Json
      }
      approve_stock_audit_session: {
        Args: { p_session_id: string }
        Returns: Json
      }
      asset_owner_institution: { Args: { p_asset_id: string }; Returns: string }
      audit_log_institution_id: {
        Args: { p_event_data: Json }
        Returns: string
      }
      can_access_art_cycle: { Args: { p_cycle_id: string }; Returns: boolean }
      can_access_institution_blood_bank: {
        Args: { p_institution_id: string }
        Returns: boolean
      }
      can_approve_pharmacy_adjustments: {
        Args: { p_institution_id: string }
        Returns: boolean
      }
      can_insert_delivery_custody: {
        Args: { p_delivery_order_id: string }
        Returns: boolean
      }
      can_manage_courier_document: {
        Args: { p_screening_id: string }
        Returns: boolean
      }
      can_manage_courier_record: {
        Args: { p_courier_id: string }
        Returns: boolean
      }
      can_manage_courier_verification: {
        Args: { p_courier_id: string }
        Returns: boolean
      }
      can_manage_optical: {
        Args: { p_institution_id: string; p_user_id: string }
        Returns: boolean
      }
      can_merge_patients: { Args: never; Returns: boolean }
      can_perform_service: {
        Args: { provider_id: string; service_category_id: string }
        Returns: boolean
      }
      can_record_vitals_for: {
        Args: { p_patient_id: string }
        Returns: boolean
      }
      can_view_courier_location: {
        Args: { p_courier_id: string; p_delivery_tracking_id: string }
        Returns: boolean
      }
      can_view_delivery_history: {
        Args: { p_delivery_order_id: string }
        Returns: boolean
      }
      can_view_delivery_incident: {
        Args: { p_courier_id: string; p_reported_by: string }
        Returns: boolean
      }
      can_view_delivery_seal_or_photo: {
        Args: { p_delivery_order_id: string }
        Returns: boolean
      }
      can_view_support_ticket: {
        Args: { p_ticket_id: string; p_user_id: string }
        Returns: boolean
      }
      check_financial_controls: {
        Args: {
          p_amount: number
          p_institution_id: string
          p_transaction_type: string
        }
        Returns: {
          approval_threshold: number
          dual_auth_threshold: number
          requires_approval: boolean
          requires_dual_authorization: boolean
        }[]
      }
      check_low_stock_alerts: {
        Args: never
        Returns: {
          current_quantity: number
          institution_id: string
          medication_name: string
          minimum_stock_level: number
          reorder_quantity: number
          urgency_level: string
        }[]
      }
      cleanup_old_form_data: { Args: never; Returns: undefined }
      collect_patient_allergens: {
        Args: { p_patient_id: string }
        Returns: {
          allergen: string
          severity: string
          structured: boolean
        }[]
      }
      create_hospital_bill: {
        Args: {
          p_due_date?: string
          p_hospital_id: string
          p_insurance_info_id?: string
          p_lines: Json
          p_patient_id: string
        }
        Returns: Json
      }
      create_insurance_provider: {
        Args: { p_code?: string; p_name: string }
        Returns: {
          code: string
          id: string
          name: string
        }[]
      }
      create_manual_invoice: {
        Args: {
          p_discount?: number
          p_due_date?: string
          p_institution_id: string
          p_insurance_provider?: string
          p_lines: Json
          p_notes?: string
          p_patient_id: string
          p_patient_name: string
          p_tax?: number
        }
        Returns: Json
      }
      create_pharmacy_sale: {
        Args: {
          p_customer_id?: string
          p_items: Json
          p_payment_method?: string
          p_pharmacy_id: string
          p_prescription_id?: string
        }
        Returns: Json
      }
      create_pos_sale: {
        Args: {
          p_customer_name?: string
          p_customer_phone?: string
          p_discount_percent?: number
          p_items: Json
          p_payment_method?: string
          p_payment_reference?: string
          p_pharmacy_id: string
          p_prescription_id?: string
        }
        Returns: Json
      }
      current_courier_id: { Args: never; Returns: string }
      delete_patient_allergy: {
        Args: { p_allergy_id: string }
        Returns: undefined
      }
      delete_user: { Args: never; Returns: undefined }
      dispense_medicine_batches: {
        Args: {
          p_institution_id: string
          p_inventory_item_id: string
          p_inventory_table: string
          p_notes?: string
          p_quantity: number
          p_reference_id?: string
          p_reference_type?: string
        }
        Returns: Json
      }
      drug_classes_for: { Args: { p_name: string }; Returns: string[] }
      drug_names_match: { Args: { p_a: string; p_b: string }; Returns: boolean }
      emergency_patient_search: {
        Args: { q: string }
        Returns: {
          nm: string
          pid: string
        }[]
      }
      ensure_hospital_billing_draft: {
        Args: { p_admission_id: string; p_hospital_id: string }
        Returns: Json
      }
      expire_lapsed_subscriptions: { Args: never; Returns: number }
      find_or_create_patient: {
        Args: {
          p_address?: string
          p_allergies?: string
          p_blood_type?: string
          p_chronic_conditions?: string
          p_date_of_birth?: string
          p_email?: string
          p_emergency_contact_name?: string
          p_emergency_contact_phone?: string
          p_first_name: string
          p_gender?: string
          p_institution_id: string
          p_last_name: string
          p_phone?: string
          p_source?: string
        }
        Returns: {
          created: boolean
          matched_by: string
          patient_id: string
        }[]
      }
      find_potential_duplicates: {
        Args: { p_limit?: number }
        Returns: {
          dob_a: string
          dob_b: string
          id_a: string
          id_b: string
          match_reason: string
          name_a: string
          name_b: string
          phone_a: string
          phone_b: string
          score: number
        }[]
      }
      fulfill_marketplace_order: { Args: { p_order_id: string }; Returns: Json }
      generate_receipt_number: {
        Args: { p_pharmacy_id: string }
        Returns: string
      }
      get_current_user_admin_level: {
        Args: never
        Returns: Database["public"]["Enums"]["admin_level"]
      }
      get_current_user_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role"]
      }
      get_diagnosis_by_id: {
        Args: { diagnosis_id: string }
        Returns: {
          analysis: string | null
          created_at: string
          id: string
          patient_context: Json | null
          symptoms: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ai_diagnosis_history"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_institution_application_details: {
        Args: { institution_id: string }
        Returns: Json
      }
      get_institution_appointments: {
        Args: { p_institution_id: string }
        Returns: {
          appointment_date: string
          appointment_time: string
          appointment_type: string
          created_at: string
          id: string
          patient_email: string
          patient_first_name: string
          patient_id: string
          patient_last_name: string
          provider_first_name: string
          provider_id: string
          provider_last_name: string
          status: string
        }[]
      }
      get_institution_compliance_status: {
        Args: { p_institution_id: string }
        Returns: {
          council_status: string
          institution_id: string
          issues: Json
          nhis_status: string
          overall_compliance: string
          tax_status: string
        }[]
      }
      get_invitation_by_token: {
        Args: { p_token: string }
        Returns: {
          department_name: string
          email: string
          expires_at: string
          id: string
          institution_id: string
          institution_name: string
          specialty: string
          staff_role: string
          status: string
        }[]
      }
      get_my_diagnosis_history: {
        Args: never
        Returns: {
          analysis: string | null
          created_at: string
          id: string
          patient_context: Json | null
          symptoms: string
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "ai_diagnosis_history"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_procedure_price: {
        Args: {
          p_date?: string
          p_institution_id: string
          p_procedure_id: string
        }
        Returns: {
          currency: string
          institution_id: string
          is_active: boolean
          price: number
          procedure_id: string
        }[]
      }
      get_provider_application_details: {
        Args: { provider_id: string }
        Returns: Json
      }
      get_provider_booked_slots: {
        Args: { p_from: string; p_ids: string[]; p_to: string }
        Returns: {
          provider_id: string
          slot_date: string
          slot_time: string
        }[]
      }
      get_public_platform_counts: {
        Args: never
        Returns: {
          appointments: number
          doctors: number
          hospitals: number
          patients: number
          pharmacies: number
        }[]
      }
      get_public_profile: {
        Args: { _user_id: string }
        Returns: {
          avatar_url: string
          first_name: string
          id: string
          last_name: string
          role: Database["public"]["Enums"]["user_role"]
          specialty: string
        }[]
      }
      get_smart_invoice_settings_public: {
        Args: { p_institution_id: string }
        Returns: Json
      }
      get_staff_invitation_by_token: {
        Args: { p_token: string }
        Returns: {
          accepted_at: string | null
          created_at: string
          department_id: string | null
          department_name: string | null
          email: string
          expires_at: string
          id: string
          institution_id: string
          invited_by: string | null
          specialty: string | null
          staff_role: string
          status: string
          token: string
        }[]
        SetofOptions: {
          from: "*"
          to: "staff_invitations"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_user_roles: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"][]
      }
      has_admin_scope: { Args: { p_uid?: string }; Returns: boolean }
      has_break_glass_access: {
        Args: { p_patient_id: string }
        Returns: boolean
      }
      has_care_relationship: {
        Args: { _patient: string; _provider: string }
        Returns: boolean
      }
      has_collecting_role: { Args: { p_user_id: string }; Returns: boolean }
      has_patient_relationship: {
        Args: { p_patient_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_kb_views: { Args: { p_slug: string }; Returns: undefined }
      increment_template_use: {
        Args: { p_template_id: string }
        Returns: undefined
      }
      insert_applications_for_doctors: { Args: never; Returns: undefined }
      is_admin_via_profiles: {
        Args: { check_user_id: string }
        Returns: boolean
      }
      is_asset_shareable: { Args: { p_asset_id: string }; Returns: boolean }
      is_assigned_courier: {
        Args: { p_delivery_order_id: string }
        Returns: boolean
      }
      is_camp_staff: { Args: { p_camp_id: string }; Returns: boolean }
      is_courier_assigned_to_patient: {
        Args: { p_courier_id: string }
        Returns: boolean
      }
      is_courier_row: { Args: { p_courier_id: string }; Returns: boolean }
      is_indent_staff: { Args: { p_indent_id: string }; Returns: boolean }
      is_institution_admin: {
        Args: { institution_id: string }
        Returns: boolean
      }
      is_institution_admin_of: {
        Args: { p_institution_id: string }
        Returns: boolean
      }
      is_institution_finance_staff: {
        Args: { p_institution_id: string }
        Returns: boolean
      }
      is_institution_member: {
        Args: { p_institution_id: string }
        Returns: boolean
      }
      is_institution_staff: {
        Args: { institution_id: string; user_id: string }
        Returns: boolean
      }
      is_institution_staff_for_patient: {
        Args: { p_patient_id: string }
        Returns: boolean
      }
      is_institution_staff_member: {
        Args: { institution_id: string }
        Returns: boolean
      }
      is_institution_super_admin: {
        Args: { p_institution_id: string; p_uid: string }
        Returns: boolean
      }
      is_institution_suspended: {
        Args: { p_institution_id: string }
        Returns: boolean
      }
      is_own_courier_document: {
        Args: { p_screening_id: string }
        Returns: boolean
      }
      is_pharmacy_operator: {
        Args: { p_institution_id: string }
        Returns: boolean
      }
      is_provider_suspended: { Args: { p_user_id: string }; Returns: boolean }
      is_service_role: { Args: never; Returns: boolean }
      is_super_admin: { Args: never; Returns: boolean }
      is_superadmin: { Args: never; Returns: boolean }
      is_support_staff: { Args: { p_user_id: string }; Returns: boolean }
      is_verified_prescriber: { Args: { p_user_id: string }; Returns: boolean }
      is_zra_institution_admin: {
        Args: { p_institution_id: string }
        Returns: boolean
      }
      is_zra_institution_member: {
        Args: { p_institution_id: string }
        Returns: boolean
      }
      issue_blood: {
        Args: { p_issued_by?: string; p_notes?: string; p_request_id: string }
        Returns: string
      }
      kiosk_check_in: {
        Args: {
          p_department?: string
          p_institution_id: string
          p_notes?: string
          p_patient_id: string
        }
        Returns: {
          already_checked_in: boolean
          department: string
          patient_name: string
          token_id: string
          token_number: string
        }[]
      }
      kiosk_lookup_patient: {
        Args: { p_institution_id: string; p_phone: string }
        Returns: {
          active_token_number: string
          first_name: string
          has_appointment_today: boolean
          last_name: string
          patient_id: string
        }[]
      }
      kiosk_terminal_info: {
        Args: { p_institution_id: string }
        Returns: {
          can_operate: boolean
          institution_name: string
        }[]
      }
      lab_institution_access: {
        Args: { p_institution_id: string; p_viewer: string }
        Returns: boolean
      }
      lab_result_in_scope: {
        Args: {
          p_request_id: string
          p_technician_id: string
          p_test_id: string
          p_viewer: string
        }
        Returns: boolean
      }
      list_patient_insurance: {
        Args: { p_hospital_id: string; p_patient_id: string }
        Returns: Json
      }
      log_emergency_lookup: {
        Args: { p_ids: string[]; p_term: string }
        Returns: undefined
      }
      log_patient_record_access: {
        Args: { p_context?: Json; p_patient_id: string; p_surface: string }
        Returns: undefined
      }
      lookup_user_id_by_email: { Args: { p_email: string }; Returns: string }
      map_staff_role_to_app_role: {
        Args: { _staff_role: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      merge_patients: {
        Args: { p_duplicate: string; p_reason?: string; p_survivor: string }
        Returns: Json
      }
      next_wholesale_order_number: { Args: never; Returns: string }
      normalize_drug_name: { Args: { p_name: string }; Returns: string }
      post_stock_writeoff: {
        Args: { p_writeoff_id: string }
        Returns: undefined
      }
      prescription_till_paid: {
        Args: { p_hospital_id: string; p_prescription_id: string }
        Returns: Json
      }
      process_full_payment: {
        Args: {
          p_currency?: string
          p_idempotency_key?: string
          p_institution_id?: string
          p_patient_id: string
          p_payment_method?: string
          p_payment_type?: string
          p_provider_id: string
          p_service_id?: string
          p_total_amount: number
        }
        Returns: Json
      }
      process_payment_with_splits:
        | {
            Args: {
              p_institution_id?: string
              p_payment_id: string
              p_provider_id: string
              p_total_amount: number
            }
            Returns: Json
          }
        | {
            Args: {
              p_institution_id?: string
              p_payment_id: string
              p_payment_type?: string
              p_provider_id: string
              p_total_amount: number
            }
            Returns: Json
          }
      process_refund_atomic: {
        Args: {
          p_amount: number
          p_payment_id: string
          p_reason: string
          p_requester: string
        }
        Returns: Json
      }
      process_wallet_transaction:
        | {
            Args: {
              p_amount: number
              p_description?: string
              p_payment_id?: string
              p_transaction_type: string
              p_user_id: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_amount: number
              p_description?: string
              p_gateway_ref?: string
              p_payment_id?: string
              p_transaction_type: string
              p_user_id: string
            }
            Returns: Json
          }
      profile_admin_level_of: {
        Args: { p_profile_id: string }
        Returns: Database["public"]["Enums"]["admin_level"]
      }
      profile_role_of: {
        Args: { p_profile_id: string }
        Returns: Database["public"]["Enums"]["user_role"]
      }
      quarantine_expired_batches: {
        Args: { p_institution_id?: string }
        Returns: number
      }
      record_blood_donation: {
        Args: {
          p_blood_type: string
          p_collected_by?: string
          p_component_type?: string
          p_donor_id: string
          p_expiry_date?: string
          p_hospital_id: string
          p_screening_notes?: string
          p_screening_status?: string
          p_units_collected?: number
        }
        Returns: string
      }
      record_security_event: {
        Args: {
          p_email?: string
          p_event_data?: Json
          p_event_type: string
          p_user_agent?: string
        }
        Returns: string
      }
      redeem_promo_code: {
        Args: { p_code: string; p_context?: string }
        Returns: Json
      }
      request_break_glass_access: {
        Args: { p_patient_id: string; p_reason: string }
        Returns: string
      }
      resolve_item_tax_rate: {
        Args: {
          p_fallback?: number
          p_institution_id: string
          p_template_id: string
        }
        Returns: number
      }
      resolve_payment_amount: {
        Args: { _reference_id: string; _reference_type: string }
        Returns: number
      }
      resolve_service_price: { Args: { _service_id: string }; Returns: number }
      resolve_service_provider: {
        Args: { _service_id: string }
        Returns: string
      }
      revoke_break_glass_access: {
        Args: { p_grant_id: string }
        Returns: boolean
      }
      screen_medications: {
        Args: {
          p_exclude_prescription_id?: string
          p_med_names: string[]
          p_patient_id: string
        }
        Returns: Json
      }
      search_institution_patients: {
        Args: { p_institution_id: string; p_query?: string }
        Returns: {
          date_of_birth: string
          email: string
          first_name: string
          last_name: string
          on_roster: boolean
          patient_id: string
          phone: string
          source: string
        }[]
      }
      search_patients_for_provider: {
        Args: { p_search: string }
        Returns: {
          email: string
          first_name: string
          id: string
          last_name: string
        }[]
      }
      set_institution_suspended: {
        Args: {
          p_institution_id: string
          p_reason?: string
          p_suspended: boolean
        }
        Returns: undefined
      }
      set_provider_suspended: {
        Args: { p_reason?: string; p_suspended: boolean; p_user_id: string }
        Returns: undefined
      }
      settle_platform_revenue: {
        Args: {
          p_amount: number
          p_currency?: string
          p_description?: string
          p_external_ref: string
          p_gateway: string
          p_payer_id: string
          p_reference_id?: string
          p_reference_type: string
        }
        Returns: Json
      }
      shares_institution_with_provider: {
        Args: { p_provider_id: string }
        Returns: boolean
      }
      summarize_safety_findings: { Args: { p_blocking: Json }; Returns: string }
      transfer_institution_superadmin: {
        Args: { p_institution_id: string; p_new_admin_id: string }
        Returns: undefined
      }
      user_affiliated_with_institution: {
        Args: { p_institution_id: string }
        Returns: boolean
      }
      user_can_report_for_institution: {
        Args: { p_institution_id: string; p_user_id: string }
        Returns: boolean
      }
      user_can_verify_for_lab: {
        Args: { p_lab_institution_id: string; p_user_id: string }
        Returns: boolean
      }
      user_can_view_lab_profile: {
        Args: { profile_id: string; viewer_id: string }
        Returns: boolean
      }
      user_institution_ids: { Args: never; Returns: string[] }
      user_is_institution_staff_for_institution: {
        Args: { p_institution_id: string; p_user_id: string }
        Returns: boolean
      }
      user_is_institution_staff_for_patient: {
        Args: { p_patient_id: string; p_viewer_id: string }
        Returns: boolean
      }
      user_manages_institution: { Args: { inst_id: string }; Returns: boolean }
      user_manages_mch_institution: {
        Args: { p_institution_id: string }
        Returns: boolean
      }
      user_manages_procurement_institution: {
        Args: { p_institution_id: string }
        Returns: boolean
      }
      user_shares_appointment_with: {
        Args: { other_id: string; viewer_id: string }
        Returns: boolean
      }
    }
    Enums: {
      admin_level: "admin" | "institution_admin" | "superadmin"
      app_role:
        | "patient"
        | "health_personnel"
        | "admin"
        | "institution_admin"
        | "pharmacy"
        | "institution_staff"
        | "doctor"
        | "nurse"
        | "pharmacist"
        | "lab_technician"
        | "radiologist"
        | "lab"
        | "support"
        | "super_admin"
        | "cxo"
        | "receptionist"
        | "hr_manager"
        | "ot_staff"
        | "phlebotomist"
        | "billing_staff"
        | "inventory_manager"
        | "triage_staff"
        | "maintenance_manager"
        | "specialist"
        | "ambulance_staff"
        | "pathologist"
        | "medical_licentiate"
        | "clinical_officer"
        | "dentist"
        | "dental_therapist"
        | "registered_nurse"
        | "enrolled_nurse"
        | "midwife"
        | "pharmacy_technologist"
        | "wholesale_pharmacy"
        | "radiographer"
        | "physiotherapist"
        | "occupational_therapist"
        | "nutritionist"
        | "optometrist"
        | "psychologist"
        | "environmental_health_officer"
        | "community_health_worker"
        | "traditional_practitioner"
        | "medical_records_officer"
        | "optician"
        | "finance_manager"
        | "courier"
      attendance_status: "present" | "absent" | "late" | "half_day" | "on_leave"
      experience_level: "entry" | "intermediate" | "expert"
      healthcare_provider_type:
        | "doctor"
        | "nurse"
        | "hospital"
        | "clinic"
        | "pharmacy"
        | "nursing_home"
        | "dentist"
        | "optician"
        | "dermatology_clinic"
        | "physiotherapy"
        | "radiology_center"
        | "eye_clinic"
        | "skin_clinic"
        | "dental_clinic"
        | "specialty_clinic"
        | "laboratory"
        | "wholesale_pharmacy"
        | "health_post"
        | "rural_health_centre"
        | "urban_health_centre"
        | "mini_hospital"
        | "district_hospital"
        | "provincial_hospital"
        | "tertiary_hospital"
        | "maternity_hospital"
        | "children_hospital"
        | "mental_hospital"
        | "cancer_hospital"
        | "cardiac_hospital"
        | "eye_hospital"
        | "orthopaedic_hospital"
        | "dialysis_centre"
        | "physiotherapy_centre"
        | "retail_pharmacy"
        | "hospital_pharmacy"
        | "health_shop"
        | "imaging_centre"
        | "diagnostic_centre"
        | "blood_bank"
        | "hospice"
        | "home_care"
        | "rehabilitation_centre"
        | "private_practice"
        | "central_hospital"
        | "childrens_hospital"
        | "community_pharmacy"
        | "day_surgery_centre"
        | "diagnostic_center"
        | "diagnostic_laboratory"
        | "fertility_clinic"
        | "general_hospital"
        | "health_screening_centre"
        | "large_hospital"
        | "pathology_lab"
        | "psychiatric_hospital"
        | "radiology_centre"
        | "specialized_clinic"
        | "specialized_hospital"
        | "surgical_centre"
        | "teaching_hospital"
        | "trauma_centre"
        | "university_hospital"
        | "vaccination_centre"
      invoice_status:
        | "draft"
        | "sent"
        | "paid"
        | "partial"
        | "overdue"
        | "cancelled"
        | "refunded"
      leave_status: "pending" | "approved" | "rejected" | "cancelled"
      leave_type:
        | "annual"
        | "sick"
        | "maternity"
        | "paternity"
        | "unpaid"
        | "compassionate"
        | "study"
      medication_type:
        | "tablet"
        | "capsule"
        | "liquid"
        | "injection"
        | "cream"
        | "ointment"
        | "drops"
        | "inhaler"
        | "powder"
        | "other"
      payment_mode:
        | "cash"
        | "card"
        | "mobile_money"
        | "insurance"
        | "bank_transfer"
        | "cheque"
      promo_code_type: "one_time" | "new_users_only" | "referral" | "multi_use"
      queue_priority: "emergency" | "urgent" | "normal" | "low"
      queue_status:
        | "waiting"
        | "serving"
        | "completed"
        | "cancelled"
        | "no_show"
      triage_level: "critical" | "urgent" | "standard" | "non_urgent"
      triage_urgency: "emergency" | "urgent" | "routine" | "self_care"
      user_role:
        | "admin"
        | "health_personnel"
        | "patient"
        | "institution_admin"
        | "institution_staff"
        | "medical_records_officer"
        | "pharmacy"
        | "wholesale_pharmacy"
        | "pharmacist"
        | "pharmacy_technologist"
        | "lab"
        | "lab_technician"
        | "doctor"
        | "specialist"
        | "medical_licentiate"
        | "clinical_officer"
        | "dentist"
        | "dental_therapist"
        | "nurse"
        | "registered_nurse"
        | "enrolled_nurse"
        | "midwife"
        | "radiologist"
        | "radiographer"
        | "pathologist"
        | "physiotherapist"
        | "occupational_therapist"
        | "nutritionist"
        | "optometrist"
        | "psychologist"
        | "environmental_health_officer"
        | "community_health_worker"
        | "traditional_practitioner"
        | "support"
        | "super_admin"
        | "cxo"
        | "receptionist"
        | "hr_manager"
        | "ot_staff"
        | "phlebotomist"
        | "billing_staff"
        | "inventory_manager"
        | "triage_staff"
        | "maintenance_manager"
        | "ambulance_staff"
        | "finance_manager"
        | "courier"
        | "optician"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      admin_level: ["admin", "institution_admin", "superadmin"],
      app_role: [
        "patient",
        "health_personnel",
        "admin",
        "institution_admin",
        "pharmacy",
        "institution_staff",
        "doctor",
        "nurse",
        "pharmacist",
        "lab_technician",
        "radiologist",
        "lab",
        "support",
        "super_admin",
        "cxo",
        "receptionist",
        "hr_manager",
        "ot_staff",
        "phlebotomist",
        "billing_staff",
        "inventory_manager",
        "triage_staff",
        "maintenance_manager",
        "specialist",
        "ambulance_staff",
        "pathologist",
        "medical_licentiate",
        "clinical_officer",
        "dentist",
        "dental_therapist",
        "registered_nurse",
        "enrolled_nurse",
        "midwife",
        "pharmacy_technologist",
        "wholesale_pharmacy",
        "radiographer",
        "physiotherapist",
        "occupational_therapist",
        "nutritionist",
        "optometrist",
        "psychologist",
        "environmental_health_officer",
        "community_health_worker",
        "traditional_practitioner",
        "medical_records_officer",
        "optician",
        "finance_manager",
        "courier",
      ],
      attendance_status: ["present", "absent", "late", "half_day", "on_leave"],
      experience_level: ["entry", "intermediate", "expert"],
      healthcare_provider_type: [
        "doctor",
        "nurse",
        "hospital",
        "clinic",
        "pharmacy",
        "nursing_home",
        "dentist",
        "optician",
        "dermatology_clinic",
        "physiotherapy",
        "radiology_center",
        "eye_clinic",
        "skin_clinic",
        "dental_clinic",
        "specialty_clinic",
        "laboratory",
        "wholesale_pharmacy",
        "health_post",
        "rural_health_centre",
        "urban_health_centre",
        "mini_hospital",
        "district_hospital",
        "provincial_hospital",
        "tertiary_hospital",
        "maternity_hospital",
        "children_hospital",
        "mental_hospital",
        "cancer_hospital",
        "cardiac_hospital",
        "eye_hospital",
        "orthopaedic_hospital",
        "dialysis_centre",
        "physiotherapy_centre",
        "retail_pharmacy",
        "hospital_pharmacy",
        "health_shop",
        "imaging_centre",
        "diagnostic_centre",
        "blood_bank",
        "hospice",
        "home_care",
        "rehabilitation_centre",
        "private_practice",
        "central_hospital",
        "childrens_hospital",
        "community_pharmacy",
        "day_surgery_centre",
        "diagnostic_center",
        "diagnostic_laboratory",
        "fertility_clinic",
        "general_hospital",
        "health_screening_centre",
        "large_hospital",
        "pathology_lab",
        "psychiatric_hospital",
        "radiology_centre",
        "specialized_clinic",
        "specialized_hospital",
        "surgical_centre",
        "teaching_hospital",
        "trauma_centre",
        "university_hospital",
        "vaccination_centre",
      ],
      invoice_status: [
        "draft",
        "sent",
        "paid",
        "partial",
        "overdue",
        "cancelled",
        "refunded",
      ],
      leave_status: ["pending", "approved", "rejected", "cancelled"],
      leave_type: [
        "annual",
        "sick",
        "maternity",
        "paternity",
        "unpaid",
        "compassionate",
        "study",
      ],
      medication_type: [
        "tablet",
        "capsule",
        "liquid",
        "injection",
        "cream",
        "ointment",
        "drops",
        "inhaler",
        "powder",
        "other",
      ],
      payment_mode: [
        "cash",
        "card",
        "mobile_money",
        "insurance",
        "bank_transfer",
        "cheque",
      ],
      promo_code_type: ["one_time", "new_users_only", "referral", "multi_use"],
      queue_priority: ["emergency", "urgent", "normal", "low"],
      queue_status: ["waiting", "serving", "completed", "cancelled", "no_show"],
      triage_level: ["critical", "urgent", "standard", "non_urgent"],
      triage_urgency: ["emergency", "urgent", "routine", "self_care"],
      user_role: [
        "admin",
        "health_personnel",
        "patient",
        "institution_admin",
        "institution_staff",
        "medical_records_officer",
        "pharmacy",
        "wholesale_pharmacy",
        "pharmacist",
        "pharmacy_technologist",
        "lab",
        "lab_technician",
        "doctor",
        "specialist",
        "medical_licentiate",
        "clinical_officer",
        "dentist",
        "dental_therapist",
        "nurse",
        "registered_nurse",
        "enrolled_nurse",
        "midwife",
        "radiologist",
        "radiographer",
        "pathologist",
        "physiotherapist",
        "occupational_therapist",
        "nutritionist",
        "optometrist",
        "psychologist",
        "environmental_health_officer",
        "community_health_worker",
        "traditional_practitioner",
        "support",
        "super_admin",
        "cxo",
        "receptionist",
        "hr_manager",
        "ot_staff",
        "phlebotomist",
        "billing_staff",
        "inventory_manager",
        "triage_staff",
        "maintenance_manager",
        "ambulance_staff",
        "finance_manager",
        "courier",
        "optician",
      ],
    },
  },
} as const
