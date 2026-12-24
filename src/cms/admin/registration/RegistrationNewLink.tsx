import { NewLinkButton } from './NewLinkButton'

/**
 * Admin sidebar: lets staff send a candidate who lost their private link a new
 * one, after checking who they are. Server wrapper; the button is a client component.
 */
type Props = { data?: { id?: number | string; payment?: { status?: string | null } | null } | null }

export function RegistrationNewLink({ data }: Props) {
  if (!data?.id) return null
  return <NewLinkButton id={String(data.id)} paid={data.payment?.status === 'paid'} />
}
