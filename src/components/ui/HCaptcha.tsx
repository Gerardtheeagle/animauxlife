import { forwardRef } from 'react'
import HCaptchaLib from '@hcaptcha/react-hcaptcha'

// Clé de site hCaptcha — remplacez par la vôtre sur https://dashboard.hcaptcha.com
// La clé ci-dessous est la clé de test officielle hCaptcha (toujours valide en développement)
export const HCAPTCHA_SITE_KEY = import.meta.env.VITE_HCAPTCHA_SITE_KEY ?? '10000000-ffff-ffff-ffff-000000000001'

interface HCaptchaProps {
  onVerify: (token: string) => void
  onExpire?: () => void
}

export const HCaptcha = forwardRef<HCaptchaLib, HCaptchaProps>(
  ({ onVerify, onExpire }, ref) => {
    return (
      <HCaptchaLib
        ref={ref}
        sitekey={HCAPTCHA_SITE_KEY}
        theme="dark"
        onVerify={onVerify}
        onExpire={onExpire}
        languageOverride="fr"
      />
    )
  }
)

HCaptcha.displayName = 'HCaptcha'
