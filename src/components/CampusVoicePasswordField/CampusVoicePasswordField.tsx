'use client';

import InputAdornment from '@mui/material/InputAdornment';
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import { useState } from 'react';
import { CampusVoiceIconBtn } from '../CampusVoiceIconBtn';
import { CampusVoiceTextField, type CampusVoiceTextFieldProps } from '../CampusVoiceTextField';

export type CampusVoicePasswordFieldProps = Omit<CampusVoiceTextFieldProps, 'type'>;

/** Campo de password com botão para mostrar/ocultar. */
export function CampusVoicePasswordField({
  slotProps,
  sx,
  autoComplete = 'current-password',
  ...rest
}: CampusVoicePasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <CampusVoiceTextField
      type={visible ? 'text' : 'password'}
      autoComplete={autoComplete}
      slotProps={{
        ...slotProps,
        input: {
          ...slotProps?.input,
          endAdornment: (
            <InputAdornment position="end">
              <CampusVoiceIconBtn
                aria-label={visible ? 'Ocultar password' : 'Mostrar password'}
                aria-pressed={visible}
                onClick={() => setVisible((v) => !v)}
                onMouseDown={(event) => event.preventDefault()}
                edge="end"
              >
                {visible ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
              </CampusVoiceIconBtn>
            </InputAdornment>
          ),
        },
      }}
      sx={[
        ...(Array.isArray(sx) ? sx : [sx]),
        {
          '& input::-ms-reveal, & input::-ms-clear': { display: 'none' },
        },
      ]}
      {...rest}
    />
  );
}
