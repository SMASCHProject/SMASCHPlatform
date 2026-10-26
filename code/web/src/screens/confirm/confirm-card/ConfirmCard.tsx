import { useBreakpoint } from '../../../hooks';
import { useSearchParams } from 'next/navigation';
import { EmailConfirmationCard } from './email-confirmation/EmailConfirmationCard';
import { RequestConfirmationCard } from './request-confirmation/RequestConfirmationCard';
import { RequestConfirmationSuccessCard } from './request-confirmation-success/RequestConfirmationSuccessCard';
import { ConfirmCardContainer } from './styles';

type Props = {
    onResendConfirmation: (data: { email: string }) => void;
    onConfirmation: (code?: string) => void;
    showConfirmationError: boolean;
};
export const ConfirmCard = ({
    onResendConfirmation,
    onConfirmation,
    showConfirmationError
}: Props) => {
    const breakpoint = useBreakpoint();
    const searchParams = useSearchParams();
    const sentParam = searchParams.get('sent');
    const codeParam = searchParams.get('code');
    const emailParam = searchParams.get('email');

    return (
        <ConfirmCardContainer elevation={3} breakpoint={breakpoint}>
            {codeParam && emailParam ? (
                <EmailConfirmationCard
                    code={codeParam}
                    email={emailParam}
                    onConfirmation={onConfirmation}
                    showConfirmationError={showConfirmationError}
                />
            ) : sentParam ? (
                <RequestConfirmationSuccessCard />
            ) : (
                <RequestConfirmationCard onResendConfirmation={onResendConfirmation} />
            )}
        </ConfirmCardContainer>
    );
};
