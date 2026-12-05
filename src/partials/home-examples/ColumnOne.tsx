import * as React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../dashkit/Card';
import { Button } from '../../dashkit/Button/Button';
import { Input } from '../../dashkit/Input/Input';
import { Badge } from '../../dashkit/Badge';
import { Divider } from '../../dashkit/Divider/Divider';
import { Avatar, AvatarGroup } from '../../dashkit/Avatar';
import { AnimateNumber } from '../../dashkit/AnimateNumber';
import { ProgressBar } from '../../dashkit/ProgressBar/ProgressBar';
import { Surface } from '../../dashkit/Surface/Surface';
import { Slider } from '../../dashkit/Slider/Slider';
import { Stepper, Step } from '../../dashkit/Stepper';
import { Pagination } from '../../dashkit/Pagination/Pagination';
import { Modal, ModalHeader, ModalContent, ModalFooter } from '../../dashkit/Modal';
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem, DropdownLabel, DropdownSeparator } from '../../dashkit/Dropdown';
import { toast } from '../../dashkit/Toast/useToast';
import { StatsCard } from '../../dashkit/StatsCard/StatsCard';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../dashkit/Table';
import { FiMail, FiLock, FiZap, FiMoreHorizontal, FiTrendingUp, FiShieldOff, FiActivity, FiShield, FiDollarSign, FiPlay, FiSkipBack, FiSkipForward, FiHelpCircle, FiLock as FiFingerprint, FiAlertTriangle, FiUsers, FiSettings, FiLogOut, FiServer } from 'react-icons/fi';
import { FaGoogle, FaGithub } from 'react-icons/fa';
import { IconButton } from '../../dashkit/IconButton/IconButton';
import { CopyField } from '../../dashkit/CopyField/CopyField';
import { Switch } from '../../dashkit/Switch/Switch';
import { FiGlobe } from 'react-icons/fi';
import { AVATAR_URLS } from './Constants';

export function ColumnOne() {
  const [paginatedPage, setPaginatedPage] = React.useState(1);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  return (
    <div className="flex flex-col gap-4">
      {/* 1. Login Form Example */}
      <Card>
        <CardHeader leftIcon={<FiLock size={18} />}>
          <CardTitle>Welcome Back</CardTitle>
          <CardDescription>Enter your credentials to access your dashboard.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Email Address"
            placeholder="name@example.com"
            leftIcon={<FiMail size={16} />}
            defaultValue="carllos@dashkit.ui"
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            leftIcon={<FiLock size={16} />}
            defaultValue="password123"
          />
          <Button className="w-full mt-2" variant="filled">Sign in to account</Button>

          <Divider className="py-2">Or continue with</Divider>

          <div className="grid grid-cols-2 gap-3">
             <Button variant="outlined" className="w-full flex items-center gap-2">
                <FaGoogle size={14} />
                Google
             </Button>
             <Button variant="outlined" className="w-full flex items-center gap-2">
                <FaGithub size={14} />
                GitHub
             </Button>
          </div>

          <div className="text-center pt-2">
             <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">Forgot your password?</a>
          </div>
        </CardContent>
      </Card>

      {/* 4. Action / Quick Settings Example */}
      <Card>
        <CardHeader leftIcon={<FiZap size={18} />}>
           <CardTitle>System Optimizer</CardTitle>
           <CardDescription>Configure your node performance and scaling settings.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
              <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Current Load</span>
                  <FiZap size={14} className="text-muted-foreground" />
              </div>
              <div className="text-3xl font-bold tracking-tighter">84.2%</div>
              <ProgressBar
                value={84.2}
                size="sm"
                color="primary"
              />
          </div>

          <div className="flex flex-col gap-3">
              <Button variant="outlined" className="w-full">Run System Diagnostics</Button>
              <Button variant="soft" className="w-full">Export Metrics Data</Button>
          </div>
        </CardContent>
      </Card>

      {/* 7. Team Activity Card (New with Avatars) */}
      <Card>
         <CardHeader 
            leftIcon={<FiUsers size={18} />}
            action={<Badge content="12 Active" color="primary" variant="soft" />}
         >
            <CardTitle>Active Team</CardTitle>
            <CardDescription>Members currently online.</CardDescription>
         </CardHeader>
         <CardContent className="space-y-5">
            <div className="flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <AvatarGroup max={3} spacing="md" size="sm">
                     <Avatar src={AVATAR_URLS.user1} alt="User 1" />
                     <Avatar src={AVATAR_URLS.user2} alt="User 2" />
                     <Avatar src={AVATAR_URLS.user3} alt="User 3" />
                     <Avatar src={AVATAR_URLS.user4} alt="User 4" />
                     <Avatar src={AVATAR_URLS.user5} alt="User 5" />
                  </AvatarGroup>
                  <div className="flex flex-col">
                     <span className="text-sm font-bold">In Collaboration</span>
                     <span className="text-xs text-muted-foreground">Design System Project</span>
                  </div>
               </div>
               <Dropdown>
                  <DropdownTrigger asChild>
                     <IconButton aria-label="Project actions" variant="soft" icon={<FiMoreHorizontal size={14} />} />
                  </DropdownTrigger>
                  <DropdownContent className="w-56" align="end">
                     <DropdownLabel>Project Actions</DropdownLabel>
                     <DropdownSeparator />
                     <DropdownItem leftIcon={<FiUsers size={14} />}>Manage Team</DropdownItem>
                     <DropdownItem leftIcon={<FiSettings size={14} />}>Project Settings</DropdownItem>
                     <DropdownSeparator />
                     <DropdownItem leftIcon={<FiLogOut size={14} />} destructive>Leave Project</DropdownItem>
                  </DropdownContent>
               </Dropdown>
            </div>

            <Divider />

            <div className="space-y-4">
               <div className="flex items-center justify-between group cursor-pointer">
                  <div className="flex items-center gap-3">
                     <Avatar size="sm" src={AVATAR_URLS.user1} alt="Carlos N." />
                     <div className="flex flex-col">
                        <span className="text-sm font-bold group-hover:text-primary transition-colors">Carlos N.</span>
                        <span className="text-xs text-muted-foreground italic">Lead Architect</span>
                     </div>
                  </div>
                  <FiTrendingUp className="text-success" size={14} />
               </div>

               <div className="flex items-center justify-between group cursor-pointer">
                  <div className="flex items-center gap-3">
                     <Avatar size="sm" src={AVATAR_URLS.user2} alt="Ana Blue" />
                     <div className="flex flex-col">
                        <span className="text-sm font-bold group-hover:text-primary transition-colors">Ana Blue</span>
                        <span className="text-xs text-muted-foreground italic">Product Manager</span>
                     </div>
                  </div>
                  <div className="size-2 rounded-full bg-primary" />
               </div>
            </div>
         </CardContent>
      </Card>

      {/* Revenue Growth Stats Card */}
      <StatsCard
        title="Revenue Growth"
        value={128450}
        prefix="$"
        trend={24.5}
        trendLabel="vs last month"
        status="success"
        icon={<FiDollarSign className="text-success" size={16} />}
        chart={{
          data: [110, 115, 112, 118, 122, 128],
        }}
        animate
      />

      {/* 11. Security Events (New) */}
      <Card>
         <CardHeader 
            leftIcon={<FiShield size={18} />}
         >
            <CardTitle>Security Events</CardTitle>
            <CardDescription>Recent threat intelligence log.</CardDescription>
         </CardHeader>
         <CardContent className="space-y-4">
            <div className="divide-y divide-border/60">
               <div className="flex items-center justify-between py-2.5 first:pt-0">
                  <div className="flex items-center gap-3">
                     <FiShieldOff className="text-muted-foreground" size={16} />
                     <div className="flex flex-col">
                        <span className="text-sm font-bold leading-tight">Unauthorized Entry</span>
                        <span className="text-xs text-muted-foreground tracking-wider font-bold uppercase">Node 0x42-E</span>
                     </div>
                  </div>
                  <Badge content="Critical" color="danger" variant="soft" />
               </div>
               <div className="flex items-center justify-between py-2.5 last:pb-0">
                  <div className="flex items-center gap-3">
                     <FiActivity className="text-muted-foreground" size={16} />
                     <div className="flex flex-col">
                        <span className="text-sm font-bold leading-tight">API Rate Limit</span>
                        <span className="text-xs text-muted-foreground tracking-wider font-bold uppercase">Public Access</span>
                     </div>
                  </div>
                  <Badge content="Warning" color="primary" variant="soft" />
               </div>
            </div>
            <Button variant="outlined" size="sm" className="w-full">View Security Logs</Button>
         </CardContent>
        </Card>

        {/* Cluster Nodes (Table) */}
        <Card>
           <CardHeader
              leftIcon={<FiServer size={18} />}
              action={<Badge content="3 Active" color="success" variant="soft" />}
           >
              <CardTitle>Cluster Nodes</CardTitle>
              <CardDescription>Status across regions.</CardDescription>
           </CardHeader>
           <CardContent>
              <Table>
                 <TableHeader>
                    <TableRow>
                       <TableHead>Node</TableHead>
                       <TableHead>Region</TableHead>
                       <TableHead>Status</TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    <TableRow>
                       <TableCell className="font-medium text-foreground">us-east-1a</TableCell>
                       <TableCell>iad-1</TableCell>
                       <TableCell><Badge content="Healthy" color="success" variant="soft" /></TableCell>
                    </TableRow>
                    <TableRow>
                       <TableCell className="font-medium text-foreground">eu-west-1b</TableCell>
                       <TableCell>fra-1</TableCell>
                       <TableCell><Badge content="Healthy" color="success" variant="soft" /></TableCell>
                    </TableRow>
                    <TableRow>
                       <TableCell className="font-medium text-foreground">ap-east-1a</TableCell>
                       <TableCell>hkg-1</TableCell>
                       <TableCell><Badge content="Standby" color="primary" variant="soft" /></TableCell>
                    </TableRow>
                 </TableBody>
              </Table>
           </CardContent>
        </Card>

        {/* 18. Wallet Portfolio (New) */}
        <Card>
           <CardHeader
              leftIcon={<FiDollarSign className="text-success" size={18} />}
              action={<Badge content="Active" color="success" variant="soft" />}
           >
              <CardTitle>Portfolio</CardTitle>
           </CardHeader>
           <CardContent className="space-y-4">
              <div className="flex flex-col gap-1">
                 <span className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Total Balance</span>
                 <div className="text-3xl font-bold tracking-tighter">
                   <AnimateNumber value={42850.25} prefix="$" precision={2} />
                 </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-border/60">
                 <div className="flex items-center gap-2 text-success">
                    <FiTrendingUp size={14} />
                    <span className="text-xs font-bold">+12.4% this month</span>
                 </div>
                 <span className="text-xs font-bold">+$4,210.00</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                 <Button variant="filled" size="sm" className="w-full">Trade</Button>
                 <Button variant="soft" size="sm" className="w-full">History</Button>
              </div>
           </CardContent>
        </Card>

        {/* New 1: Podcast / Audio Player */}
        <Card>
           <CardContent className="space-y-5">
              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-3">
                    <Avatar src={AVATAR_URLS.user3} size="lg" shape="square" />
                    <div className="flex flex-col">
                       <span className="text-sm font-bold tracking-tight">Design Details</span>
                       <span className="text-xs text-muted-foreground">Episode 42: The future of UI frameworks.</span>
                    </div>
                 </div>
                 <Badge content="1.5x" color="primary" variant="soft" />
              </div>

              <div className="flex flex-col gap-1.5">
                 <Slider defaultValue={38} showValue={false} />
                 <div className="flex items-center justify-between text-xs text-muted-foreground font-medium font-mono tabular-nums">
                    <span>12:45</span>
                    <span>32:10</span>
                 </div>
              </div>

              <div className="flex items-center justify-center gap-6 pt-1">
                 <IconButton
                   aria-label="Previous track"
                   variant="soft"
                   rounded
                   icon={<FiSkipBack size={18} />}
                 />
                 <IconButton
                   aria-label="Play track"
                   variant="filled"
                   rounded
                   className="size-14 shadow-lg shadow-primary/25"
                   icon={<FiPlay size={22} className="ml-0.5 fill-current" />}
                 />
                 <IconButton
                   aria-label="Next track"
                   variant="soft"
                   rounded
                   icon={<FiSkipForward size={18} />}
                 />
              </div>
           </CardContent>
        </Card>

        {/* New 5: Modal Trigger Example */}
        <Card>
           <CardHeader leftIcon={<FiLock className="text-danger" size={18} />}>
              <CardTitle>Danger Zone</CardTitle>
              <CardDescription>Irreversible actions for this project.</CardDescription>
           </CardHeader>
           <CardContent className="space-y-4">
              <Surface variant="danger" className="p-3 flex flex-col gap-1">
                 <span className="text-sm font-bold">Delete this project</span>
                 <span className="text-xs">Once you delete it, there is no going back. Please be certain.</span>
              </Surface>
              <Button variant="outlined" className="w-full" onClick={() => setIsModalOpen(true)}>
                 Delete Project
              </Button>
           </CardContent>
        </Card>

        {/* New 9: Support Ticket */}
        <Card>
           <CardHeader
              leftIcon={<FiHelpCircle size={18} />}
              action={<Badge content="High Priority" color="primary" variant="soft" />}
           >
              <CardTitle>Active Ticket</CardTitle>
              <CardDescription>Support requested.</CardDescription>
           </CardHeader>
           <CardContent className="space-y-4">
               <Stepper activeStep={1} orientation="vertical" className="mt-2 ml-1">
                  <Step 
                     title={<span className="text-sm font-bold leading-tight">Billing page crash on Safari</span>}
                     description="Ticket #1042 • Opened 2 hours ago"
                     icon={<FiHelpCircle size={14} />}
                  />
                  <Step 
                     title={<span className="text-sm font-bold leading-tight">Support Team (Ana)</span>}
                     description="We're looking into this right away. Fix deploying soon!"
                     icon={<Avatar src={AVATAR_URLS.user2} size="xs" />}
                  />
               </Stepper>
               <Button variant="outlined" size="sm" className="w-full">Reply to Ticket</Button>
           </CardContent>
        </Card>

        {/* New 13: Transaction History (Pagination) */}
        <Card>
           <CardHeader
              leftIcon={<FiZap size={18} />}
           >
              <CardTitle>Transactions</CardTitle>
              <CardDescription>View your latest transfers.</CardDescription>
           </CardHeader>
           <CardContent className="space-y-4">
              <div className="flex flex-col gap-2">
                 <div className="flex items-center justify-between py-2 hover:bg-ds-50/50 dark:hover:bg-ds-800/30 ds-rounded transition-colors">
                    <span className="text-sm font-medium">Stripe Payout</span>
                    <span className="text-sm font-bold text-success">+$124.50</span>
                 </div>
                 <div className="flex items-center justify-between py-2 hover:bg-ds-50/50 dark:hover:bg-ds-800/30 ds-rounded transition-colors">
                    <span className="text-sm font-medium">AWS Hosting</span>
                    <span className="text-sm font-bold">-$45.00</span>
                 </div>
                  <div className="flex items-center justify-between py-2 hover:bg-ds-50/50 dark:hover:bg-ds-800/30 ds-rounded transition-colors">
                    <span className="text-sm font-medium">Github Pro</span>
                    <span className="text-sm font-bold">-$4.00</span>
                 </div>
              </div>
               <div className="pt-2 border-t border-border flex justify-center">
                  <Pagination currentPage={paginatedPage} totalPages={10} onChange={setPaginatedPage} siblingCount={0} />
               </div>
            </CardContent>
         </Card>

        {/* New 15: Security Perimeter (New) */}
        <Card>
           <CardHeader
              leftIcon={<FiFingerprint size={18} />}
              action={<Badge content="Enforced" color="info" variant="soft" />}
           >
              <CardTitle>Security Perimeter</CardTitle>
              <CardDescription>Biometric and hardware key status.</CardDescription>
           </CardHeader>
           <CardContent className="space-y-4">
              <div className="space-y-3">
                 <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">TouchID / FaceID</span>
                    <Badge content="Active" color="primary" variant="solid" dot pulse show />
                 </div>
                 <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Hardware Key (Yubico)</span>
                    <span className="text-xs text-muted-foreground italic">Connected via USB-C</span>
                 </div>
                  <div className="flex items-center justify-between">
                     <span className="text-sm font-medium">Node Encryption</span>
                     <Badge content="AES-256" color="info" variant="soft" />
                  </div>
                  <div className="flex items-center justify-between">
                     <span className="text-sm font-medium">Active VPN Tunnel</span>
                     <Badge content="Connected" color="primary" variant="soft" />
                  </div>
                  <div className="flex items-center justify-between">
                     <span className="text-sm font-medium">System Firewall</span>
                     <Badge content="Enabled" color="info" variant="soft" />
                  </div>
                  <div className="flex items-center justify-between">
                     <span className="text-sm font-medium">Malware Protection</span>
                     <Badge content="Scanning" color="primary" variant="solid" dot />
                  </div>
                  <div className="flex items-center justify-between">
                     <span className="text-sm font-medium">Secure Boot</span>
                     <Badge content="Active" color="primary" variant="soft" />
                  </div>
              </div>
              <Button variant="filled" className="w-full" onClick={() => toast({ title: 'Authentication', description: 'Biometric scan initiated.', type: 'info', invert: true })}>Re-verify Identity</Button>
           </CardContent>
        </Card>
      {/* Webhook Subscriptions (CopyField, Switch, Button) */}
      <Card>
         <CardHeader leftIcon={<FiGlobe size={18} />}>
            <CardTitle>Webhook Endpoints</CardTitle>
            <CardDescription>Listen for real-time deployment and incident events.</CardDescription>
         </CardHeader>
         <CardContent className="space-y-4">
            <CopyField
               label="Payload URL"
               value="https://api.dashkit.dev/v1/hooks/prod_edge_99a"
            />
            <div className="space-y-2 pt-1">
               <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                  Event Subscriptions
               </span>
               <div className="divide-y divide-border/60">
                  <div className="flex items-center justify-between py-2 text-sm">
                     <div className="flex flex-col">
                        <span className="font-medium text-foreground text-xs">Deployments & Releases</span>
                        <span className="text-[11px] text-muted-foreground">Trigger on successful builds</span>
                     </div>
                     <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between py-2 text-sm">
                     <div className="flex flex-col">
                        <span className="font-medium text-foreground text-xs">Security & Failovers</span>
                        <span className="text-[11px] text-muted-foreground">Alert on perimeter breaches</span>
                     </div>
                     <Switch defaultChecked />
                  </div>
               </div>
            </div>
            <div className="flex items-center justify-between pt-1">
               <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-success shrink-0" />
                  <span>Delivery Active (200 OK)</span>
               </div>
               <Button
                  size="sm"
                  variant="outlined"
                  onClick={() => toast({ title: 'Webhook Pinged', description: 'Test event delivered with status 200 OK.', type: 'success' })}
               >
                  Test Ping
               </Button>
            </div>
         </CardContent>
      </Card>

      {/* Modals */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <ModalHeader onClose={() => setIsModalOpen(false)}>
           <h3 className="text-lg font-semibold">Delete Project</h3>
        </ModalHeader>
        <ModalContent className="flex flex-col gap-4">
           <div className="flex items-start gap-4">
              <div className="size-11 rounded-full bg-danger/10 flex items-center justify-center shrink-0">
                 <FiAlertTriangle className="text-danger" size={22} />
              </div>
              <div className="space-y-1">
                 <p className="text-sm font-medium">Are you sure you want to delete this project?</p>
                 <p className="text-sm text-muted-foreground leading-relaxed"> This action cannot be undone. All resources and data associated with this project will be permanently removed.</p>
              </div>
           </div>
        </ModalContent>
        <ModalFooter>
          <Button variant="outlined" onClick={() => setIsModalOpen(false)}>Cancel</Button>
          <Button
            color="danger"
            onClick={() => { setIsModalOpen(false); toast({ type: 'error', description: 'Project deleted successfully!', invert: true }); }}
          >
            Delete Project
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
