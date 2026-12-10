import React from 'react';
import { Tooltip } from '@mui/material';
import { styled } from '@mui/material/styles';

const SignalContainer = styled('div')(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'flex-end',
  gap: theme.spacing(0.375), // ~3px
  height: 20,
}));

const SignalBar = styled('span', {
  shouldForwardProp: (prop) =>
    prop !== 'isActive' && prop !== 'strength' && prop !== 'heightPercent',
})(({ theme, isActive, strength, heightPercent }) => {
  let activeColor = theme.palette.success.main;
  if (strength <= 2) activeColor = theme.palette.error.main;
  if (strength <= 4) activeColor = theme.palette.warning.main;

  return {
    width: 2,
    height: `${heightPercent}%`,
    borderRadius: 1,
    backgroundColor: isActive ? activeColor : theme.palette.action.disabledBackground,
    transition: theme.transitions.create('background-color', {
      duration: theme.transitions.duration.short,
    }),
  };
});

export default function SignalStrength({ strength, maxBars = 6 }) {
  return (
    <Tooltip title={`Signal: ${strength}/${maxBars}`}>
      <SignalContainer
        role="img"
        aria-label={`Signal strength: ${strength} out of ${maxBars} bars`}
      >
        {Array.from({ length: maxBars }, (_, index) => {
          const barNumber = index + 1;
          const isActive = barNumber <= strength;
          const heightPercent = (barNumber / maxBars) * 100;

          return (
            <SignalBar
              key={barNumber}
              isActive={isActive}
              strength={strength}
              heightPercent={heightPercent}
            />
          );
        })}
      </SignalContainer>
    </Tooltip>
  );
}
