import type { ReactNode } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { Skeleton } from '@/components/ui/skeleton';
import { Toaster } from '@/components/ui/sonner';
import { DomainGallery } from './DomainGallery';
import { FeatureGallery } from './FeatureGallery';
import { ScenarioPanelView } from './ScenarioPanelView';
import { SharedGallery } from './SharedGallery';

const buttonVariants = ['default', 'secondary', 'text', 'destructive', 'ghost'] as const;
const buttonSizes = ['sm', 'default', 'lg'] as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-label font-semibold text-fg-secondary uppercase">{title}</h2>
      {children}
    </section>
  );
}

export function UiGallery() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-8 bg-background p-5 font-sans text-fg-primary">
      <h1 className="text-heading font-bold">UI primitives</h1>

      <Section title="ScenarioPanel (live mock)">
        <ScenarioPanelView />
      </Section>

      <Section title="Button">
        {buttonSizes.map((size) => (
          <div key={size} className="flex flex-wrap items-center gap-2">
            {buttonVariants.map((variant) => (
              <Button key={variant} variant={variant} size={size}>
                {variant} {size}
              </Button>
            ))}
          </div>
        ))}
        <div className="flex items-center gap-2">
          <Button size="icon" variant="ghost" aria-label="Add">
            <Plus aria-hidden="true" />
          </Button>
          <Button disabled>disabled</Button>
          <Button variant="destructive" size="lg" className="flex-1">
            Unlink account
          </Button>
        </div>
      </Section>

      <Section title="Card">
        <Card>Card content</Card>
      </Section>

      <Section title="Badge">
        <div className="flex gap-2">
          <Badge>NYSE</Badge>
          <Badge>NASDAQ</Badge>
        </div>
      </Section>

      <Section title="Skeleton">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      </Section>

      <Section title="Drawer">
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="secondary">Open drawer</Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Drawer title</DrawerTitle>
              <DrawerDescription>Bottom sheet built on vaul.</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <Button variant="destructive" size="lg">
                Confirm
              </Button>
              <DrawerClose asChild>
                <Button variant="text">Cancel</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </Section>

      <Section title="Toaster (base theme)">
        <Button variant="secondary" onClick={() => toast('Base toast')}>
          Show toast
        </Button>
      </Section>

      <SharedGallery />

      <DomainGallery />

      <FeatureGallery />

      <Toaster />
    </main>
  );
}
