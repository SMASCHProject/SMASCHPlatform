import * as React from 'react';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DatePicker, DatePickerProps } from '@mui/x-date-pickers';
import { de } from 'date-fns/locale';

interface SMASCHDatePickerProps extends DatePickerProps<Date> {
    disablePast?: boolean;
}

const SMASCHDatePicker = (props: SMASCHDatePickerProps) => {
    return (
        // For now, we only support the de format for date values (01.02.2023)
        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={de}>
            <DatePicker
                sx={{ flex: 1, '.MuiInputBase-root': { height: 56 } }}
                disablePast={props.disablePast ?? true}
                {...props}
            />
        </LocalizationProvider>
    );
};

export { SMASCHDatePicker };
