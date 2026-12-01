import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useInstitutionAffiliation } from "@/hooks/useInstitutionAffiliation";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Building2, Network, Plus, Settings, Users, DollarSign,
  TrendingUp, Globe, MapPin, Phone, Mail, CheckCircle, XCircle,
  Clock, AlertTriangle, ArrowRight, Edit, Trash2, Eye
} from "lucide-react";
import { LoadingScreen } from "@/components/LoadingScreen";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

interface InstitutionNetwork {
  id: string;
  network_name: string;
  network_type: string;
  headquarters_id?: string;
  shared_services: any;
  centralized_pricing: boolean;
  centralized_inventory: boolean;
  cross_billing_enabled: boolean;
  created_at: string;
}

interface NetworkMember {
  id: string;
  network_id: string;
  institution_id: string;
  member_type: string;
  billing_code?: string;
  commission_rate: number;
  is_active: boolean;
  joined_at: string;
  institution?: {
    id: string;
    name: string;
    type: string;
    city: string;
    country: string;
    is_verified: boolean;
  };
}

interface Country {
  id: string;
  code: string;
  name: string;
  currency_code: string;
  currency_symbol: string;
  phone_prefix: string;
  tax_rate: number;
  is_active: boolean;
}

export const MultiCenterManagement = () => {
  const navigate = useNavigate();
  const { institutionId } = useInstitutionAffiliation();
  const [loading, setLoading] = useState(true);
  const [networks, setNetworks] = useState<InstitutionNetwork[]>([]);
  const [members, setMembers] = useState<NetworkMember[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [selectedNetwork, setSelectedNetwork] = useState<InstitutionNetwork | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showMemberDialog, setShowMemberDialog] = useState(false);

  // Form states
  const [networkForm, setNetworkForm] = useState({
    network_name: "",
    network_type: "hospital_chain",
    centralized_pricing: false,
    centralized_inventory: false,
    cross_billing_enabled: false,
  });

  const [memberForm, setMemberForm] = useState({
    network_id: "",
    institution_id: "",
    member_type: "branch",
    billing_code: "",
    commission_rate: 0,
  });

  useEffect(() => {
    fetchMultiCenterData();
  }, []);

  const fetchMultiCenterData = async () => {
    try {
      const [networksRes, membersRes, countriesRes] = await Promise.all([
        supabase.from("institution_networks").select("*").order("created_at", { ascending: false }),
        supabase.from("institution_network_members").select(`
          *,
          institution:healthcare_institutions(id, name, type, city, country, is_verified)
        `).order("joined_at", { ascending: false }),
        supabase.from("countries").select("*").eq("is_active", true).order("name"),
      ]);

      if (networksRes.data) setNetworks(networksRes.data);
      if (membersRes.data) setMembers(membersRes.data);
      if (countriesRes.data) setCountries(countriesRes.data);
    } catch (error) {
      console.error("Error fetching multi-center data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNetwork = async () => {
    // Networks are owned by their headquarters institution: the RLS
    // policy only lets the HQ institution's admin (or its cxo, or a
    // platform admin) create one, and a NULL headquarters_id fails
    // closed. The active workspace institution is the headquarters.
    if (!institutionId) {
      toast.error("Link your account to a facility first — the network needs a headquarters institution.");
      return;
    }
    try {
      const { error } = await supabase.from("institution_networks").insert({
        network_name: networkForm.network_name,
        network_type: networkForm.network_type,
        headquarters_id: institutionId,
        shared_services: {},
        centralized_pricing: networkForm.centralized_pricing,
        centralized_inventory: networkForm.centralized_inventory,
        cross_billing_enabled: networkForm.cross_billing_enabled,
      });

      if (error) throw error;
      setShowCreateDialog(false);
      fetchMultiCenterData();
    } catch (error) {
      console.error("Error creating network:", error);
    }
  };

  const handleAddMember = async () => {
    try {
      const { error } = await supabase.from("institution_network_members").insert({
        network_id: memberForm.network_id,
        institution_id: memberForm.institution_id,
        member_type: memberForm.member_type,
        billing_code: memberForm.billing_code,
        commission_rate: memberForm.commission_rate,
      });

      if (error) throw error;
      setShowMemberDialog(false);
      fetchMultiCenterData();
    } catch (error) {
      console.error("Error adding member:", error);
    }
  };

  const networkTypeLabels: Record<string, string> = {
    hospital_chain: "Hospital Chain",
    clinic_network: "Clinic Network",
    integrated_system: "Integrated System",
  };

  const memberTypeLabels: Record<string, string> = {
    headquarters: "Headquarters",
    branch: "Branch",
    affiliate: "Affiliate",
    partner: "Partner",
  };

  if (loading) return <LoadingScreen />;

  return (
    <div className="pb-16">
      {/* Header */}
      <div className="doc-page-header px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-primary-500 text-white flex items-center justify-center shrink-0">
              <Network className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold truncate">Multi-Center Management</h1>
              <p className="text-xs text-muted-foreground font-medium truncate">Network Administration & Cross-Institution Operations</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button className="bg-gold hover:bg-gold-deep text-gold-ink font-semibold text-xs flex items-center gap-2">
                  <Plus className="h-4 w-4" /> Create Network
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="text-lg font-semibold">Create New Network</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <Label className="text-xs font-semibold">Network Name</Label>
                    <Input
                      value={networkForm.network_name}
                      onChange={(e) => setNetworkForm({ ...networkForm, network_name: e.target.value })}
                      placeholder="e.g., Regional Health Network"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">Network Type</Label>
                    <Select value={networkForm.network_type} onValueChange={(value) => setNetworkForm({ ...networkForm, network_type: value })}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hospital_chain">Hospital Chain</SelectItem>
                        <SelectItem value="clinic_network">Clinic Network</SelectItem>
                        <SelectItem value="integrated_system">Integrated System</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold">Centralized Pricing</Label>
                      <Switch
                        checked={networkForm.centralized_pricing}
                        onCheckedChange={(checked) => setNetworkForm({ ...networkForm, centralized_pricing: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold">Centralized Inventory</Label>
                      <Switch
                        checked={networkForm.centralized_inventory}
                        onCheckedChange={(checked) => setNetworkForm({ ...networkForm, centralized_inventory: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold">Cross-Billing Enabled</Label>
                      <Switch
                        checked={networkForm.cross_billing_enabled}
                        onCheckedChange={(checked) => setNetworkForm({ ...networkForm, cross_billing_enabled: checked })}
                      />
                    </div>
                  </div>
                  <Button onClick={handleCreateNetwork} className="w-full bg-gold hover:bg-gold-deep text-gold-ink font-semibold">
                    Create Network
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6 pt-6">
        <Tabs defaultValue="networks" className="space-y-6">
          <TabsList className="bg-card border border-border p-1">
            <TabsTrigger value="networks" className="">
              <Network className="h-4 w-4 mr-2" /> Networks
            </TabsTrigger>
            <TabsTrigger value="members" className="">
              <Users className="h-4 w-4 mr-2" /> Members
            </TabsTrigger>
            <TabsTrigger value="countries" className="">
              <Globe className="h-4 w-4 mr-2" /> Countries
            </TabsTrigger>
            <TabsTrigger value="billing" className="">
              <DollarSign className="h-4 w-4 mr-2" /> Cross-Billing
            </TabsTrigger>
          </TabsList>

          {/* Networks Tab */}
          <TabsContent value="networks" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {networks.map((network) => (
                <Card key={network.id} className="border-border hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-primary-500 text-white flex items-center justify-center">
                          <Building2 className="h-5 w-5" />
                        </div>
                        <div>
                          <CardTitle className="text-sm font-semibold">{network.network_name}</CardTitle>
                          <Badge variant="outline" className="text-xs mt-1">
                            {networkTypeLabels[network.network_type] || network.network_type}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedNetwork(network)}
                        className="h-8 w-8 p-0"
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Institutions</span>
                      <span className="font-semibold">
                        {members.filter((m) => m.network_id === network.id).length}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      {network.centralized_pricing && (
                        <Badge className="bg-success-700 text-white">Central Pricing</Badge>
                      )}
                      {network.centralized_inventory && (
                        <Badge className="bg-purple-700 text-white">Central Inventory</Badge>
                      )}
                      {network.cross_billing_enabled && (
                        <Badge className="bg-warning-700 text-white">Cross-Billing</Badge>
                      )}
                    </div>
                    <div className="pt-2 border-t border-border">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-xs font-semibold"
                        onClick={() => {
                          setSelectedNetwork(network);
                          setShowMemberDialog(true);
                        }}
                      >
                        <Plus className="h-3 w-3 mr-1" /> Add Institution
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Members Tab */}
          <TabsContent value="members" className="space-y-4">
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="overflow-x-auto"><table className="w-full min-w-[640px]">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2.5">Institution</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2.5">Network</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2.5">Role</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-4 py-2.5">Commission</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2.5">Status</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2.5">Joined</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2.5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((member) => (
                    <tr key={member.id} className="border-t border-border hover:bg-canvas-bone ">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-primary-500 text-white flex items-center justify-center">
                            <Building2 className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold">{member.institution?.name}</div>
                            <div className="text-xs text-muted-foreground">{member.institution?.type}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {networks.find((n) => n.id === member.network_id)?.network_name}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="text-xs">
                          {memberTypeLabels[member.member_type] || member.member_type}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-right tnum font-medium">{member.commission_rate}%</td>
                      <td className="px-4 py-3">
                        {member.is_active ? (
                          <Badge className="bg-success-700 text-white text-xs">Active</Badge>
                        ) : (
                          <Badge className="bg-error-700 text-white text-xs">Inactive</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {new Date(member.joined_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-red-500">
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            </div>
          </TabsContent>

          {/* Countries Tab */}
          <TabsContent value="countries" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {countries.map((country) => (
                <Card key={country.id} className="border-border">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-primary-500 text-white flex items-center justify-center">
                        <Globe className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-sm font-semibold">{country.name}</CardTitle>
                        <div className="text-xs text-muted-foreground">{country.code}</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Currency</span>
                      <span className="font-semibold">{country.currency_code} ({country.currency_symbol})</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Tax Rate</span>
                      <span className="font-semibold">{(country.tax_rate * 100).toFixed(0)}%</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Phone Prefix</span>
                      <span className="font-semibold">{country.phone_prefix}</span>
                    </div>
                    <div className="pt-2 border-t border-border">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-xs font-semibold"
                        onClick={() => navigate(`/country-settings/${country.id}`)}
                      >
                        <Settings className="h-3 w-3 mr-1" /> Configure
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Cross-Billing Tab */}
          <TabsContent value="billing" className="space-y-4">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-primary-500" /> Cross-Institution Billing
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl bg-muted p-4">
                  <h4 className="text-xs font-semibold mb-3">Active Cross-Billing Networks</h4>
                  <div className="space-y-2">
                    {networks.filter((n) => n.cross_billing_enabled).map((network) => (
                      <div key={network.id} className="flex items-center justify-between p-3 bg-card rounded-lg">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <div className="text-xs font-semibold">{network.network_name}</div>
                            <div className="text-xs text-muted-foreground">
                              {members.filter((m) => m.network_id === network.id).length} institutions
                            </div>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" className="text-xs">
                          Configure
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-muted p-4">
                  <h4 className="text-xs font-semibold mb-3">Billing Rules</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <ArrowRight className="h-3 w-3" />
                      <span>Commission rates apply per network member</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <ArrowRight className="h-3 w-3" />
                      <span>Cross-currency conversion handled automatically</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <ArrowRight className="h-3 w-3" />
                      <span>Tax compliance per country regulations</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Member Dialog */}
      <Dialog open={showMemberDialog} onOpenChange={setShowMemberDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">Add Institution to Network</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="text-xs font-semibold">Network</Label>
              <Select
                value={memberForm.network_id}
                onValueChange={(value) => setMemberForm({ ...memberForm, network_id: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select network" />
                </SelectTrigger>
                <SelectContent>
                  {networks.map((network) => (
                    <SelectItem key={network.id} value={network.id}>
                      {network.network_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold">Institution</Label>
              <Select
                value={memberForm.institution_id}
                onValueChange={(value) => setMemberForm({ ...memberForm, institution_id: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select institution" />
                </SelectTrigger>
                <SelectContent>
                  {/* This would be populated with available institutions */}
                  <SelectItem value="placeholder" disabled>No institutions available yet</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold">Member Type</Label>
              <Select
                value={memberForm.member_type}
                onValueChange={(value) => setMemberForm({ ...memberForm, member_type: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="headquarters">Headquarters</SelectItem>
                  <SelectItem value="branch">Branch</SelectItem>
                  <SelectItem value="affiliate">Affiliate</SelectItem>
                  <SelectItem value="partner">Partner</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold">Billing Code (Optional)</Label>
              <Input
                value={memberForm.billing_code}
                onChange={(e) => setMemberForm({ ...memberForm, billing_code: e.target.value })}
                placeholder="e.g., HQ-001"
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs font-semibold">Commission Rate (%)</Label>
              <Input
                type="number"
                value={memberForm.commission_rate}
                onChange={(e) => setMemberForm({ ...memberForm, commission_rate: parseFloat(e.target.value) })}
                placeholder="0"
                className="mt-1"
              />
            </div>
            <Button onClick={handleAddMember} className="w-full bg-gold hover:bg-gold-deep text-gold-ink font-semibold">
              Add Institution
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MultiCenterManagement;