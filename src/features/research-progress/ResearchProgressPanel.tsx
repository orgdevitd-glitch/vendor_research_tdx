import * as React from 'react';

import type { ResearchPublicView } from '@shared/types';

import { Check, Copy, Home, Plus } from '@/components/icons';
import { Info } from 'lucide-react';

import { StatusBadge } from '@/components/feedback/StatusBadge';

import { ContextualNotice } from '@/components/feedback/ContextualNotice';

import { Button } from '@/components/ui/Button';

import {

  WorkspaceGrid,

  ContextRail,

  ContentFrame,

} from '@/components/layout/ContextRail';

import { ResearchJourney } from '@/features/research-progress/ResearchJourney';

import { ResearchActivityFeed } from '@/features/research-progress/ResearchActivityFeed';

import {

  ProductJourneyMap,

  journeyActiveIndex,

} from '@/components/product/ProductJourneyMap';

import { CurrentStageSheet } from '@/components/overlays/CurrentStageSheet';

import { updateSessionResearchStatus } from '@/features/session-research-list/sessionResearchStorage';

import { useAppNavigation } from '@/navigation/navigation-context';

import { routes } from '@/navigation/route-config';

import { formatDateRu } from '@/lib/utils';



const DISMISS_KEY = 'vendor-scope:processing-notice-dismissed';



export function ResearchProgressPanel({ research }: { research: ResearchPublicView }) {

  const { nav, requestLeaveToHome } = useAppNavigation();

  const resultPath = routes.researchResult(research.publicToken);

  const [copied, setCopied] = React.useState(false);

  const [stageSheetOpen, setStageSheetOpen] = React.useState(false);

  const [noticeDismissed, setNoticeDismissed] = React.useState(

    () => sessionStorage.getItem(DISMISS_KEY) === '1',

  );



  React.useEffect(() => {

    updateSessionResearchStatus(research.publicToken, research.status);

  }, [research.publicToken, research.status]);



  const copyLink = async () => {

    const absoluteUrl =

      typeof window !== 'undefined'

        ? `${window.location.origin}${resultPath}`

        : resultPath;

    try {

      await navigator.clipboard.writeText(absoluteUrl);

      setCopied(true);

      window.setTimeout(() => setCopied(false), 1800);

    } catch {

      /* clipboard unavailable */

    }

  };



  const dismissNotice = () => {

    setNoticeDismissed(true);

    sessionStorage.setItem(DISMISS_KEY, '1');

  };



  return (

    <div className="relative vs-grid-bg pb-16">

      <WorkspaceGrid className="relative z-[1]">

        <ContextRail>

          <div className="space-y-6">

            <div className="flex items-start gap-4">

              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-yellow">

                <Check className="h-6 w-6 text-black" strokeWidth={2.5} />

              </span>

              <div className="space-y-2">

                <h1 id="route-heading" className="text-2xl font-semibold tracking-tight">

                  Анализ запущен

                </h1>

                <p className="text-sm leading-relaxed text-black-58">

                  Заявка принята и будет обработана в фоновом режиме.

                </p>

              </div>

            </div>



            {!noticeDismissed ? (

              <ContextualNotice open tone="info" onDismiss={dismissNotice}>

                Страницу можно закрыть. Анализ продолжится в фоне.

              </ContextualNotice>

            ) : null}



            <dl className="space-y-4 border-t border-black-8 pt-6 text-sm">

              <MetaRow label="Вендор" value={research.vendorName} />

              <MetaRow label="ID" value={research.displayId} mono />

              <MetaRow label="Инициатор" value={research.initiatorName} />

              <MetaRow label="Запуск" value={formatDateRu(research.createdAt)} />

              <div>

                <dt className="text-meta mb-1">Статус</dt>

                <dd>

                  <StatusBadge status={research.status} />

                </dd>

              </div>

            </dl>



            <div className="hidden border-t border-black-8 pt-6 lg:block">

              <p className="text-meta mb-3">Карта процесса</p>

              <ProductJourneyMap

                mode="live"

                activeIndex={journeyActiveIndex('processing')}

                compact

              />

            </div>

          </div>

        </ContextRail>



        <ContentFrame wide>

          <div className="space-y-6">

            <div className="flex flex-wrap gap-2">

              <Button type="button" variant="secondary" onClick={() => void copyLink()}>

                {copied ? (

                  <>

                    <Check className="h-4 w-4" />

                    Скопировано

                  </>

                ) : (

                  <>

                    <Copy className="h-4 w-4" />

                    Скопировать ссылку

                  </>

                )}

              </Button>

              <Button

                type="button"

                variant="ghost"

                data-testid="current-stage-trigger"

                onClick={() => setStageSheetOpen(true)}

              >

                <Info className="h-4 w-4" />

                Что происходит сейчас

              </Button>

              <Button type="button" variant="ghost" onClick={requestLeaveToHome}>

                <Home className="h-4 w-4" />

                На главную

              </Button>

              <Button type="button" variant="black" marker onClick={() => nav.startResearch()}>

                <Plus className="h-4 w-4" />

                Новый анализ

              </Button>

            </div>



            <ResearchJourney stage={research.stage} status={research.status} />

            <ResearchActivityFeed stage={research.stage} />

          </div>

        </ContentFrame>

      </WorkspaceGrid>



      <CurrentStageSheet

        open={stageSheetOpen}

        onClose={() => setStageSheetOpen(false)}

        stage={research.stage}

      />

    </div>

  );

}



function MetaRow({

  label,

  value,

  mono,

}: {

  label: string;

  value: string;

  mono?: boolean;

}) {

  return (

    <div>

      <dt className="text-meta mb-0.5">{label}</dt>

      <dd className={mono ? 'tabular-nums font-medium text-black' : 'text-black-72'}>

        {value}

      </dd>

    </div>

  );

}

