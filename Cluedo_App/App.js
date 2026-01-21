import { ImageBackground } from 'react-native';
const BG_IMG = require('./assets/background.png'); // adjust filename/path
import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Modal,
  Animated,
  Easing,
  Dimensions,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const guests = [
  "Kasandra Scarlet",
  "Jack Mustard",
  "Diane White",
  "Jacob Green",
  "Eleanor Peacock",
  "Victor Plum",
];
const colors = ['red', 'yellow', 'white', 'green', 'blue', 'purple'];
const colorGuestMap = {
  red: "Kasandra Scarlet",
  yellow: "Jack Mustard",
  white: "Diane White",
  green: "Jacob Green",
  blue: "Eleanor Peacock",
  purple: "Victor Plum",
};
const weapons = [
  "Candlestick",
  "Knife",
  "Trophy",
  "Pistol",
  "Rope",
  "Poison",
  "Bat",
  "Axe",
  "Dumbbell",
];
const rooms = [
  "Kitchen",
  "Guest House",
  "Observatory",
  "Dining Room",
  "Spa",
  "Theatre",
  "Living Room",
  "Hall",
  "Patio",
];
const clueStates = ['', '❌', '--', '?'];

const SCREEN_WIDTH = Dimensions.get('window').width;

const colorGuestMapInverse = Object.fromEntries(
  Object.entries(colorGuestMap).map(([k, v]) => [v, k])
);

const abilities = {
  'Kasandra Scarlet': 'Ability: Once per game, you may look at a card that one player has just shown another player',
  'Jack Mustard': 'Ability: Once per game, you may move twice. Roll the dice, move, then roll again',
  'Diane White': 'Ability: Once per game, you may move to a room that does not have a secret passage',
  'Jacob Green': 'Ability: Once per game, you may start a rumour using a room you are not in. The suspect of the rumour is moved to your room',
  'Eleanor Peacock': 'Ability: Once per game, you may randomly pick a card to look at from someone you just showed a card to',
  'Victor Plum': 'Ability: Once per game, you may start two rumours on the same turn',
};

export default function App() {
  const [playerNames, setPlayerNames] = useState(['P1', 'P2', 'P3', 'P4']);
  const [playerColors, setPlayerColors] = useState(['red', 'yellow', 'white', 'green']);
  const [clues, setClues] = useState({});
  const [notesVisible, setNotesVisible] = useState(false);
  const [notesText, setNotesText] = useState('');
  const [openDropdown, setOpenDropdown] = useState({ index: -1, x: 0, y: 0 });

  const [abilityVisible, setAbilityVisible] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState(guests[0]);
  const [abilityUsed, setAbilityUsed] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [correctClues, setCorrectClues] = useState({});   // key = clue, value = true/false
  const [manualCorrectClues, setManualCorrectClues] = useState({});
  const [autoCorrectClues, setAutoCorrectClues] = useState({});


  useEffect(() => {
    const updatedCorrectClues = {};

    Object.entries(clues).forEach(([player, cluesMap]) => {
      if (!cluesMap) return;

      Object.entries(cluesMap).forEach(([clue, value]) => {
        if (!updatedCorrectClues.hasOwnProperty(clue)) {
          updatedCorrectClues[clue] = {
            auto: false,
            manual: correctClues[clue]?.manual || null,
          };
        }

        // Count dashes for this clue across all players
        const dashCount = playerNames.reduce((count, p) => {
          return clues[p]?.[clue] === 2 ? count + 1 : count; // 2 corresponds to '--'
        }, 0);

        if (dashCount === 4) {
          // Auto-circle green
          updatedCorrectClues[clue].auto = true;
        } else {
          updatedCorrectClues[clue].auto = false;
        }
      });
    });

  setCorrectClues(updatedCorrectClues);
}, [clues, playerNames]);

  const openAbilityModal = () => setAbilityVisible(true);
  const closeAbilityModal = () => setAbilityVisible(false);

  const slideAnim = useState(new Animated.Value(SCREEN_WIDTH))[0];
  const categories = { Guests: guests, Weapons: weapons, Rooms: rooms };

  const clearAllClues = () => {
  const clearedClueStates = {};
  const clearedCorrectClues = {};

  Object.values(categories).flat().forEach(clue => {
    playerNames.forEach(player => {
      if (!clearedClueStates[player]) clearedClueStates[player] = {};
      clearedClueStates[player][clue] = 0;
    });
    clearedCorrectClues[clue] = false;
  });

  setClues(clearedClueStates);
  setCorrectClues(clearedCorrectClues);
  };

  const toggleClue = (playerIndex, clue) => {
    const player = playerNames[playerIndex];
    const currentState = clues[player]?.[clue] || 0;
    const nextState = (currentState + 1) % clueStates.length;
    setClues(prev => ({
      ...prev,
      [player]: {
        ...prev[player],
        [clue]: nextState,
      },
    }));
  };

  const toggleCorrectClue = clue => {
    setCorrectClues(prev => {
      const current = prev[clue] || { auto: false, manual: null };

      if (current.auto) {
        return prev; // prevent toggling auto-green clues
      }

      let nextManual = null;
      if (current.manual === null) nextManual = 'green';
      else if (current.manual === 'green') nextManual = 'blue';
      else if (current.manual === 'blue') nextManual = null;

      return {
        ...prev,
        [clue]: {
          auto: false,
          manual: nextManual,
        },
      };
    });
  };

  const updatePlayerName = (index, newName) => {
    const trimmed = newName.slice(0, 7);
    const updated = [...playerNames];
    updated[index] = trimmed;
    setPlayerNames(updated);
  };

  const updatePlayerColor = (index, color) => {
    const updated = [...playerColors];
    updated[index] = color;
    setPlayerColors(updated);
  };

  const isClueTicked = clue => playerNames.some(p => clues[p]?.[clue] === 2);
  const isClueCrossed = clue => playerNames.some(p => clues[p]?.[clue] === 1);

  const openNotes = () => {
    setNotesVisible(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
      easing: Easing.out(Easing.ease),
    }).start();
  };

  const closeNotes = () => {
    Animated.timing(slideAnim, {
      toValue: SCREEN_WIDTH,
      duration: 300,
      useNativeDriver: true,
      easing: Easing.in(Easing.ease),
    }).start(() => setNotesVisible(false));
  };

  const renderColorMenu = () => (
    <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpenDropdown({ index: -1, x: 0, y: 0 })}>
      <View style={[styles.dropdownMenu, { top: openDropdown.y + 30, left: Math.min(openDropdown.x, SCREEN_WIDTH - 170) }]}>
        {colors.map(c => (
          <TouchableOpacity
            key={c}
            style={styles.dropdownItem}
            onPress={() => {
              updatePlayerColor(openDropdown.index, c);
              setOpenDropdown({ index: -1, x: 0, y: 0 });
            }}
          >
            <View style={[styles.colorCircle, { backgroundColor: c, marginRight: 8 }]} />
            <Text style={{ color: c }}>{colorGuestMap[c]}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </Pressable>
  );

  return (
      <ImageBackground
        source={BG_IMG}           // make sure BG_IMG is imported as in step 2
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      >
      <TouchableOpacity
        style={styles.notesButton}
        onPress={openNotes}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons name="note-edit" size={28} color="#fff" />
      </TouchableOpacity>

      
      <TouchableOpacity
        style={[styles.notesButton, { top: 40, left: 16, right: undefined }]}  // Positioned below notes button
        onPress={openAbilityModal}
        activeOpacity={0.8}
        >
        <MaterialCommunityIcons name="account-cog" size={28} color="#fff" />
      </TouchableOpacity>

      <Modal transparent visible={notesVisible} animationType="none">
        <Animated.View
          style={[styles.notesContainer, { transform: [{ translateX: slideAnim }] }]}
        >
          <View style={styles.notesHeader}>
            <Text style={styles.notesTitle}>Notes</Text>
            <TouchableOpacity onPress={closeNotes}>
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ paddingBottom: 20 }} style={styles.notesScroll}>
            <TextInput
              style={styles.notesInput}
              multiline
              value={notesText}
              onChangeText={setNotesText}
              placeholder="Write your notes here..."
              placeholderTextColor="#aaa"
              scrollEnabled={false}
            />
          </ScrollView>
        </Animated.View>
      </Modal>

      <Modal transparent visible={abilityVisible} animationType="slide">
  <View style={styles.abilityModalContainer}>
    <View style={styles.abilityModalContent}>
      <View style={styles.notesHeader}>
        <Text style={styles.notesTitle}>Guest Ability</Text>
        <TouchableOpacity onPress={closeAbilityModal}>
          <Text style={styles.closeBtn}>✕</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
  style={[styles.dropdownBox, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 10 }]}
  onPress={() => setDropdownOpen(!dropdownOpen)}
>
  <Text style={{ color: colorGuestMapInverse[selectedGuest] || '#fff' }}>{selectedGuest}</Text>
  <MaterialCommunityIcons name={dropdownOpen ? 'chevron-up' : 'chevron-down'} size={20} color="#fff" />
</TouchableOpacity>

{dropdownOpen && (
  <View style={styles.dropdownBox}>
    {guests.map(g => (
      <TouchableOpacity
        key={g}
        onPress={() => {
          setSelectedGuest(g);
          setDropdownOpen(false);
        }}
        style={[
          styles.dropdownItem,
          selectedGuest === g && { backgroundColor: '#444' }
        ]}
      >
        <Text style={{ color: colorGuestMapInverse[g] || '#fff' }}>{g}</Text>
      </TouchableOpacity>
    ))}
  </View>
)}

      <Text
        style={[
          styles.abilityText,
          { color: colorGuestMapInverse[selectedGuest] || '#fff' }
        ]}
      >
        {abilities[selectedGuest]}
      </Text>

      <View style={styles.checkboxRow}>
        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => setAbilityUsed(prev => !prev)}
        >
          <Text style={styles.checkboxText}>{abilityUsed ? '✔️' : ''}</Text>
        </TouchableOpacity>
        <Text style={{ color: '#fff', marginLeft: 10 }}>Ability Used</Text>
      </View>
    </View>
  </View>
</Modal>

      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 80 }}>
        <View style={styles.titleBox}><Text style={styles.title}>Cluedo Clue Tracker</Text></View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View>
            <View style={styles.playerSection}>
              <View style={styles.headerRow}>
                <View style={{width: 130, justifyContent: 'center'}}>
                  <TouchableOpacity onPress={clearAllClues} style={styles.clearAllButton}>
                    <Text style={styles.clearAllText}>🗑 Clear</Text>
                  </TouchableOpacity>
                </View>
                {playerNames.map((name, idx) => (
                  <View key={idx} style={styles.playerHeader}>
                    <TextInput
                      style={[styles.nameInput, { borderColor: playerColors[idx] }]}
                      value={name}
                      placeholder="Plr"
                      placeholderTextColor="#888"
                      maxLength={7}
                      onChangeText={text => updatePlayerName(idx, text)}
                    />
                    <TouchableOpacity
                      onPress={(e) => {
                        e.target.measure((fx, fy, width, height, px, py) => {
                          setOpenDropdown({ index: idx, x: px, y: py });
                        });
                      }}
                      style={[styles.colorCircle, { backgroundColor: playerColors[idx], marginTop: 6 }]} />
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.clueSection}>
              {Object.entries(categories).map(([category, items]) => (
                <View key={category} style={styles.sectionWithBorder}>
                  <Text style={styles.sectionTitle}>{category}</Text>
                  {items.map(clue => {
                    const crossed = isClueCrossed(clue);
                    return (
                      <View key={clue} style={styles.row}>
                        <TouchableOpacity
                          onPress={() => toggleCorrectClue(clue)}
                          activeOpacity={0.7}
                          style={[
                            styles.itemWrapper,
                            (correctClues[clue]?.auto || correctClues[clue]?.manual === 'green') && styles.itemWrapperTicked,
                            correctClues[clue]?.manual === 'blue' && styles.itemWrapperTickedBlue
                          ]}
                        >
                          <Text style={[styles.itemName, isClueCrossed(clue) && styles.itemTextCrossed]}>
                            {clue}
                          </Text>
                        </TouchableOpacity>

                        
                        {playerNames.map((_, pi) => (
                          <TouchableOpacity
                            key={pi}
                            style={[styles.checkbox, { borderColor: playerColors[pi] }]}
                            onPress={() => toggleClue(pi, clue)}
                          >
                            <Text style={styles.checkboxText}>
                              {clueStates[clues[playerNames[pi]]?.[clue] || 0]}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </ScrollView>

      {openDropdown.index !== -1 && renderColorMenu()}
    </ImageBackground> 
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    padding: 16,
    paddingTop: 50,
  },
  titleBox: {
    borderWidth: 1,
    borderColor: '#444',
    borderRadius: 8,
    marginBottom: 12,
    padding: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
  },
  playerSection: {
    borderWidth: 1,
    borderColor: '#444',
    borderRadius: 8,
    padding: 8,
    marginBottom: 16,
  },
  clueSection: {
    borderWidth: 1,
    borderColor: '#555',
    borderRadius: 8,
    padding: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  spacer: {
    width: 130,
  },
  playerHeader: {
    width: 60,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  nameInput: {
    color: '#fff',
    padding: 6,
    textAlign: 'center',
    width: '100%',
    fontSize: 13,
    borderWidth: 1,
    borderRadius: 6,
  },
  colorCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#fff',
  },
  dropdownMenu: {
    position: 'absolute',
    backgroundColor: '#000',
    borderRadius: 8,
    padding: 8,
    elevation: 4,
    width: 160,
    zIndex: 999,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  sectionWithBorder: {
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#888',
    borderRadius: 8,
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    borderBottomWidth: 1,
    borderColor: '#666',
    paddingBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    borderBottomWidth: 1,
    borderColor: '#444',
    paddingVertical: 2,
  },
  itemWrapper: {
    width: 130,
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  itemWrapperTicked: {
    borderWidth: 2,
    borderColor: 'lime',
    borderRadius: 12,
  },
  itemName: {
    color: '#fff',
  },
  itemTextCrossed: {
    textDecorationLine: 'line-through',
    textDecorationColor: 'red',
    color: 'gray',
  },
  checkbox: {
    width: 60,
    height: 30,
    borderWidth: 2,
    marginLeft: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e1e1e',
    borderRadius: 4,
  },
  checkboxText: {
    color: '#fff',
    fontSize: 16,
  },
  notesButton: {
    position: 'absolute',
    top: 40,
    right: 16,
    zIndex: 30,
    backgroundColor: '#222',
    borderRadius: 8,
    padding: 8,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  notesContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: SCREEN_WIDTH,
    backgroundColor: 'rgba(0,0,0,0)',
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  notesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  notesTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  closeBtn: {
    fontSize: 24,
    color: '#fff',
  },
  notesScroll: {
    flex: 1,
  },
  notesInput: {
    flex: 1,
    color: 'white',
    fontSize: 16,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    padding: 12,
    textAlignVertical: 'top',
    minHeight: 200,
  },
  abilityModalContainer: {
  flex: 1,
  backgroundColor: 'rgba(28,28,28,0.95)',
  justifyContent: 'center',
  alignItems: 'center',
  paddingHorizontal: 16,
},
abilityModalContent: {
  width: '100%',
  maxWidth: 400,
  backgroundColor: '#2a2a2a',
  borderRadius: 12,
  padding: 16,
  elevation: 10,
  shadowColor: '#000',
  shadowOpacity: 0.4,
  shadowRadius: 6,
  shadowOffset: { width: 0, height: 3 },
},
itemWrapperTickedGreen: {
  borderWidth: 2,
  borderColor: 'lime',
  borderRadius: 12,
},
itemWrapperTickedBlue: {
  borderWidth: 2,
  borderColor: 'skyblue',
  borderRadius: 12,
},
dropdownBox: {
  borderWidth: 1,
  borderColor: '#666',
  borderRadius: 8,
  marginBottom: 12,
  backgroundColor: '#2a2a2a',
},
dropdownItem: {
  padding: 10,
  borderBottomWidth: 1,
  borderColor: '#444',
},
abilityText: {
  fontSize: 16,
  marginVertical: 12,
},
checkboxRow: {
  flexDirection: 'row',
  alignItems: 'center',
},
clearAllButton: {
  justifyContent: 'center',
  alignItems: 'center',
  paddingHorizontal: 10,
  marginRight: 5,
},
clearAllText: {
  color: '#fff',
  fontSize: 12,
  fontWeight: 'bold',
},
greenCircle: {
  borderColor: 'limegreen',
  borderWidth: 2,
  borderRadius: 8, // or 999 if fully circular
}

});