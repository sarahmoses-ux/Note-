import React, { useState } from 'react';
import { Platform, StatusBar as RNStatusBar, StyleSheet, View } from 'react-native';
import { Surface, Text, TouchableRipple } from 'react-native-paper';

type ButtonValue =
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '+'
  | '-'
  | '*'
  | '/'
  | '='
  | 'C';

const buttonRows: ButtonValue[][] = [
  ['7', '8', '9', '/'],
  ['4', '5', '6', '*'],
  ['1', '2', '3', '-'],
  ['C', '0', '=', '+'],
];

export default function CalculatorScreen() {
  const [display, setDisplay] = useState('');

  const onPress = (value: ButtonValue) => {
    if (value === '=') {
      try {
        setDisplay(eval(display).toString());
      } catch {
        setDisplay('Error');
      }
      return;
    }

    if (value === 'C') {
      setDisplay('');
      return;
    }

    setDisplay((currentValue) => (currentValue === 'Error' ? value : currentValue + value));
  };

  const getButtonStyle = (value: ButtonValue) => {
    if (value === 'C') {
      return [styles.buttonSurface, styles.utilityButton];
    }

    if (value === '=') {
      return [styles.buttonSurface, styles.equalsButton];
    }

    if (['/', '*', '-', '+'].includes(value)) {
      return [styles.buttonSurface, styles.operatorButton];
    }

    return [styles.buttonSurface, styles.numberButton];
  };

  return (
    <View style={styles.screen}>
      <View style={styles.calculatorShell}>
        <Surface style={styles.displayPanel} elevation={0}>
          <Text selectable numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.4} style={styles.displayText}>
            {display || '0'}
          </Text>
        </Surface>

        <View style={styles.keypad}>
          {buttonRows.map((row) => (
            <View key={row.join('')} style={styles.row}>
              {row.map((value) => (
                <Surface key={value} style={getButtonStyle(value)} elevation={2}>
                  <TouchableRipple
                    borderless
                    style={styles.buttonRipple}
                    onPress={() => onPress(value)}>
                    <View style={styles.buttonContent}>
                      <Text style={styles.buttonText}>{value}</Text>
                    </View>
                  </TouchableRipple>
                </Surface>
              ))}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? (RNStatusBar.currentHeight ?? 20) + 20 : 40,
    paddingBottom: 30,
  },
  calculatorShell: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: '#0f172a',
  },
  displayPanel: {
    minHeight: 140,
    justifyContent: 'center',
    alignItems: 'flex-end',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginBottom: 20,
    backgroundColor: 'transparent',
  },
  displayText: {
    width: '100%',
    color: '#f8fafc',
    fontSize: 64,
    fontWeight: '300',
    textAlign: 'right',
  },
  keypad: {
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  buttonSurface: {
    flex: 1,
    height: 72,
    borderRadius: 16,
    overflow: 'hidden',
  },
  buttonRipple: {
    flex: 1,
  },
  buttonContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberButton: {
    backgroundColor: '#1e293b',
  },
  operatorButton: {
    backgroundColor: '#334155',
  },
  utilityButton: {
    backgroundColor: '#475569',
  },
  equalsButton: {
    backgroundColor: '#38bdf8',
  },
  buttonText: {
    color: '#f8fafc',
    fontSize: 24,
    fontWeight: '600',
  },
});
