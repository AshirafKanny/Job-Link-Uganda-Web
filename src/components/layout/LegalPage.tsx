import type { ReactNode } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { formatDate } from '@/lib/format'

type Props = { title: string; path: string; lastUpdated: string; children: ReactNode }

export function LegalPage({ title, path, lastUpdated, children }: Props) {
  return (
    <>
      <PageHeader breadcrumbs={[{ name: title, path }]} title={title} lead={`Last updated ${formatDate(lastUpdated)}`} />
      <div className="container-page py-12 lg:py-16">
        <div className="prose-content max-w-3xl">{children}</div>
      </div>
    </>
  )
}
