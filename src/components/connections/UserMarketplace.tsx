
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { orIlikePattern } from '@/utils/postgrestFilter';
import { useConnections } from '@/hooks/useConnections';
import { useSession } from '@supabase/auth-helpers-react';
import { Search } from 'lucide-react';
import { toast } from 'sonner';
import { UserCard } from './UserCard';
import { ALL_CLINICIAN_ROLES } from '@/config/roleConfig';

// Any clinical cadre counts as a provider here — never just the legacy
// 'health_personnel' string, or doctors/nurses/pharmacists vanish from
// listings, lose their services, and get connection rows backwards.
const CLINICIAN_ROLES = ALL_CLINICIAN_ROLES as readonly string[];
const isClinicianRole = (role?: string | null) =>
  !!role && CLINICIAN_ROLES.includes(role);

interface UserWithServices {
  id: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  avatar_url?: string;
  role: string;
  specialty?: string;
  bio?: string;
  city?: string;
  state?: string;
  services?: Array<{
    id: string;
    name: string;
    description?: string;
    price: number;
    category: string;
    duration?: number;
  }>;
  products?: Array<{
    id: string;
    medication_name: string;
    description?: string;
    price: number;
    category: string;
    stock_quantity: number;
  }>;
  institution?: {
    id: string;
    name: string;
    type: string;
    address?: string;
  };
}

export const UserMarketplace = () => {
  const session = useSession();
  const { requestConnection, isRequestingConnection } = useConnections();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  // Get current user's profile to check their role
  const { data: currentUserProfile } = useQuery({
    queryKey: ['current-user-profile', session?.user?.id],
    queryFn: async () => {
      if (!session?.user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('id', session.user.id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!session?.user
  });

  // Fetch all users with their services and products (excluding patients for patient users)
  const { data: users, isLoading } = useQuery({
    queryKey: ['marketplace-users', searchTerm, activeTab],
    queryFn: async () => {
      if (!session?.user) throw new Error('Not authenticated');

      // Directory-safe provider listing: `profiles` is invisible to patients
      // after the public policy was dropped, so use provider_directory
      // (granted to anon/authenticated). No email/phone — directory intent
      // only. The view already enforces is_verified + show_in_search.
      let baseQuery = supabase
        .from('provider_directory')
        .select(`
          id,
          first_name,
          last_name,
          avatar_url,
          role,
          specialty,
          city,
          state
        `)
        .neq('id', session.user.id);

      // Always exclude patients from the marketplace view
      baseQuery = baseQuery.neq('role', 'patient');

      // Filter by role if specific tab is selected. The "Doctors" tab
      // covers every clinical cadre, not just the legacy role string.
      if (activeTab === 'health_personnel') {
        baseQuery = baseQuery.in('role', CLINICIAN_ROLES as any);
      } else if (activeTab !== 'all') {
        baseQuery = baseQuery.eq('role', activeTab as 'admin');
      }

      // Apply search filter
      if (searchTerm) {
        const like = orIlikePattern(searchTerm);
        baseQuery = baseQuery.or(`first_name.ilike.${like},last_name.ilike.${like},specialty.ilike.${like},city.ilike.${like}`);
      }

      const { data: profilesData, error } = await baseQuery.limit(50);
      if (error) throw error;

      // Fetch services for every clinician, not just the legacy role
      const healthPersonnelIds = profilesData
        ?.filter(p => isClinicianRole(p.role))
        .map(p => p.id) || [];

      let servicesData = [];
      if (healthPersonnelIds.length > 0) {
        const { data: services } = await supabase
          .from('healthcare_services')
          .select('*')
          .in('provider_id', healthPersonnelIds);
        servicesData = services || [];
      }

      // Fetch institutions — CEO policy (2026-10-10): only platform-mode
      // institutions that opted into public listing appear in the
      // marketplace. HMS-only ('own') institutions must never surface here.
      const { data: institutions } = await supabase
        .from('healthcare_institutions')
        .select(`
          id,
          name,
          type,
          address,
          admin_id,
          payment_mode,
          list_in_marketplace
        `)
        .eq('payment_mode', 'platform')
        .eq('list_in_marketplace', true);

      const { data: products } = await supabase
        .from('marketplace_products')
        .select(`
          id,
          medication_name,
          description,
          price,
          category,
          stock_quantity,
          pharmacy_id
        `)
        .eq('is_active', true);

      // Combine data
      const combinedUsers: UserWithServices[] = profilesData?.map(profile => {
        const userServices = servicesData.filter(s => s.provider_id === profile.id);
        const userInstitution = institutions?.find(i => i.admin_id === profile.id);
        const institutionProducts = userInstitution
          ? products?.filter(p => p.pharmacy_id === userInstitution.id) || []
          : [];

        return {
          ...profile,
          services: userServices,
          products: institutionProducts,
          institution: userInstitution
        };
      }) || [];

      return combinedUsers;
    },
    enabled: !!session?.user && !!currentUserProfile
  });

  const handleSendConnectionRequest = (targetUserId: string, targetRole: string) => {
    if (!session?.user) return;

    const isTargetProvider = isClinicianRole(targetRole);

    requestConnection({
      patient_id: isTargetProvider ? session.user.id : targetUserId,
      provider_id: isTargetProvider ? targetUserId : session.user.id,
      connection_type: 'manual',
      notes: `Connection request from ${session.user.email}`
    });
  };

  // Filter available tabs based on user role
  const getAvailableTabs = () => {
    return [
      { id: "all", label: "All", count: users?.length || 0 },
      { id: "health_personnel", label: "Doctors", count: users?.filter(u => isClinicianRole(u.role)).length || 0 },
      { id: "admin", label: "Institutions", count: users?.filter(u => u.role === 'admin').length || 0 }
    ];
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">Loading marketplace...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="text-center">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2 text-foreground">Healthcare Marketplace</h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Connect with healthcare providers{currentUserProfile?.role !== 'patient' ? ', patients,' : ''} and pharmacies
        </p>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, specialty, location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className={`grid w-full grid-cols-${getAvailableTabs().length} max-sm:flex max-sm:flex-wrap max-sm:h-auto max-sm:justify-start max-sm:rounded-[24px]`}>
            {getAvailableTabs().map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id}>
                {tab.label} ({tab.count})
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users?.map((user) => (
          <UserCard
            key={user.id}
            user={user}
            onConnect={handleSendConnectionRequest}
            isConnecting={isRequestingConnection}
          />
        ))}
      </div>

      {users?.length === 0 && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">
            {searchTerm ? 'No users found matching your search.' : 'No users available.'}
          </p>
        </div>
      )}
    </div>
  );
};
