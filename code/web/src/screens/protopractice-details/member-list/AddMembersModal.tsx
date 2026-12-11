'use client';

import { useTranslations } from 'next-intl';
import { ModalDialog } from '../../../components';
import { MandatoryInputHint, SMASCHAutocomplete } from '../../../components/inputs';
import { Stack } from '@mui/material';
import { NestedSchoolMember, User } from '../../../types';
import { useState } from 'react';
import { mapAddParticipantsUpdateToBody, Protopractice } from '../../../types/Protopractice';
import { updateProtopractice } from '../../../api/protopractices/updateProtopractice';

interface Props {
    protopractice: Protopractice;
    activeForSchool?: number;
    options: NestedSchoolMember[];
    onClose: (newUsers?: NestedSchoolMember[]) => void;
}

const AddMembersModal = ({ activeForSchool, onClose, protopractice, options }: Props) => {
    const t = useTranslations('general');
    const t_pp = useTranslations('pp');

    const [usersToAdd, setUsersToAdd] = useState<NestedSchoolMember[]>([]);

    const onSubmit = () => {
        if (usersToAdd.length === 0) onClose();
        const mappedUpdate = mapAddParticipantsUpdateToBody(protopractice, usersToAdd);
        updateProtopractice(protopractice.documentId, mappedUpdate).then((response) => {
            if (!response.error) onClose(usersToAdd);
            onClose();
        });
        setUsersToAdd([]);
        onClose();
    };

    return (
        <ModalDialog
            title={t('add_participants')}
            open={activeForSchool !== undefined}
            onClose={onClose}
            onSubmit={onSubmit}
            modalContentStyle={{
                width: 600
            }}
        >
            <Stack gap={3} py={3}>
                <SMASCHAutocomplete
                    name='new-members'
                    ariaLabel='invite members'
                    isRequired
                    value={usersToAdd}
                    onChange={(_, value) => setUsersToAdd(value as NestedSchoolMember[])}
                    label={activeForSchool === 0 ? t_pp('pp_invite_1') : t_pp('pp_invite_2')}
                    options={options}
                    getOptionId={(option: NestedSchoolMember) => option.id.toString()}
                    getOptionLabel={(option: NestedSchoolMember) => option.username}
                />
                <MandatoryInputHint />
            </Stack>
        </ModalDialog>
    );
};

export { AddMembersModal };
