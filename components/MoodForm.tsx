/**
 * 情绪记录表单：受控组件，由 EntryEditor（记一笔 / 编辑）传入状态与 onSubmit。
 * 负责等级、正文、期限、人物与触发器标签等录入体验，不包含路由与持久化细节。
 */

import { ChevronDown, Edit, Mic } from "lucide-react-native";
import { useReduceMotion } from "@/hooks/useReduceMotion";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Keyboard,
  LayoutAnimation,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  UIManager,
  View,
  useWindowDimensions,
} from "react-native";
import { DESIGN_TOKENS } from "../constants/colors";
import { useThemeStyles } from "../hooks/useThemeStyles";
import { DEADLINE_CONFIG, MOOD_CONFIG } from "../constants";
import { getDeadlineLabel, getMoodDescription, getMoodLabel } from "@/i18n/moodLabels";
import { useHapticFeedback } from "../hooks/useHapticFeedback";
import { createMoodFormStyles } from "../styles/components/MoodForm.styles";
import { useTranslation } from "react-i18next";
import { MoodLevel } from "../types";
import { areOrderedStringArraysEqual } from "../utils/arrayEquality";
import { getMoodIcon } from "../utils/moodIconUtils";
import AppIcon from "./icons/AppIcon";
import TagSelector from "./TagSelector";
import { AppChip } from "./ui/AppChip";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const MOOD_LEVEL_VALUES = Object.values(MoodLevel).filter(
  (v) => typeof v === "number",
) as MoodLevel[];

interface MoodFormProps {
  // 受控组件的值 — null = no mood selected (D-02)
  moodLevel: MoodLevel | null;
  content: string;
  deadline: string;
  isCustomDeadline: boolean;
  customDeadlineText: string;
  selectedPeople: string[];
  selectedTriggers: string[];
  // 自定义标签选项
  customPeopleOptions: string[];
  customTriggerOptions: string[];
  allPeople: string[];
  allTriggers: string[];
  // 回调函数
  onMoodLevelChange: (level: MoodLevel) => void;
  onContentChange: (content: string) => void;
  onDeadlineChange: (deadline: string) => void;
  onCustomDeadlineChange: (isCustom: boolean, text: string) => void;
  onPeopleToggle: (item: string) => void;
  onTriggersToggle: (item: string) => void;
  onAddCustomPerson: (value: string) => Promise<string[]>;
  onAddCustomTrigger: (value: string) => Promise<string[]>;
  onDeleteCustomPerson: (value: string) => Promise<string[]>;
  onDeleteCustomTrigger: (value: string) => Promise<string[]>;
  onSubmit: () => void;
  /** 结构 A：折叠人物/触发器/期限（创建与编辑同构，D-03/D-10） */
  compactMode?: boolean;
  /** 零条目时显示内联首次记录提示（D-14） */
  showFirstEntryHint?: boolean;
  /** 覆盖正文 placeholder（如首次记录暖色文案） */
  contentPlaceholder?: string;
  /** 编辑弹层等矮视口：收紧区块间距 */
  denseSections?: boolean;
  /** 正文输入获得焦点（父级可 scrollIntoView） */
  onContentFocus?: () => void;
  /** 正文失焦（父级可取消 dense / 键盘专属布局） */
  onContentBlur?: () => void;
  /** 正文旁麦克风：父级揭示既有 AudioRecorder 会话（D-04） */
  onMicPress?: () => void;
  /** 录音会话已展开时高亮麦标 */
  micActive?: boolean;
  /** 内联录音码头（D-14）：插在 content/mic 行之后、人物之前；树由 EntryEditor 拥有 */
  audioDock?: React.ReactNode;
  getPeopleLabel?: (item: string) => string;
  getTriggerLabel?: (item: string) => string;
  peopleSectionTitle?: string;
  triggersSectionTitle?: string;
}

/**
 * 情绪记录表单组件
 * 提取 Record 和 EditEntryModal 的公共表单逻辑
 */
const MoodFormComponent: React.FC<MoodFormProps> = ({
  moodLevel,
  content,
  deadline,
  isCustomDeadline,
  customDeadlineText,
  selectedPeople,
  selectedTriggers,
  customPeopleOptions,
  customTriggerOptions,
  allPeople,
  allTriggers,
  onMoodLevelChange,
  onContentChange,
  onDeadlineChange,
  onCustomDeadlineChange,
  onPeopleToggle,
  onTriggersToggle,
  onAddCustomPerson,
  onAddCustomTrigger,
  onDeleteCustomPerson,
  onDeleteCustomTrigger,
  onSubmit,
  compactMode = false,
  showFirstEntryHint = false,
  contentPlaceholder,
  denseSections = false,
  onContentFocus,
  onContentBlur,
  onMicPress,
  micActive = false,
  audioDock = null,
  getPeopleLabel = (item) => item,
  getTriggerLabel = (item) => item,
  peopleSectionTitle,
  triggersSectionTitle,
}) => {
  // 提交与校验由父组件 onSubmit 统一处理（写 store、关弹窗等）；此处仅在用户完成表单操作后触发回调。
  // 自定义标签经 handleAddCustomTag / handleDeleteCustomTag 与持久化层同步，再反映到 props 中的选项列表。

  const { width, height } = useWindowDimensions();
  const { colors } = useThemeStyles();
  const styles = useMemo(
    () => createMoodFormStyles(width, height, colors, { denseSections }),
    [width, height, colors, denseSections],
  );
  const { trigger: triggerHaptic } = useHapticFeedback();
  const { t: tRecord } = useTranslation("record");
  const { t: tCommon } = useTranslation("common");
  const { t: tOnboarding } = useTranslation("onboarding");

  // 情绪等级提示 Modal
  const [moodTipVisible, setMoodTipVisible] = useState(false);
  const [selectedMoodTip, setSelectedMoodTip] = useState<MoodLevel | null>(
    null,
  );
  const [showAdvanced, setShowAdvanced] = useState(!compactMode);
  const reduceMotion = useReduceMotion();

  const toggleAdvanced = (next: boolean) => {
    if (!reduceMotion) {
      LayoutAnimation.configureNext({
        duration: 200,
        create: {
          type: LayoutAnimation.Types.easeOut,
          property: LayoutAnimation.Properties.opacity,
        },
        update: { type: LayoutAnimation.Types.easeOut },
        delete: {
          type: LayoutAnimation.Types.easeOut,
          property: LayoutAnimation.Properties.opacity,
        },
      });
    }
    setShowAdvanced(next);
  };

  const handleAddCustomTag = async (
    type: "people" | "trigger",
    value: string,
  ) => {
    if (!value.trim()) return;

    if (type === "people") {
      if (!allPeople.includes(value)) {
        await onAddCustomPerson(value);
      }
      onPeopleToggle(value);
    } else {
      if (!allTriggers.includes(value)) {
        await onAddCustomTrigger(value);
      }
      onTriggersToggle(value);
    }
  };

  const handleDeleteCustomTag = async (
    type: "people" | "trigger",
    value: string,
  ) => {
    Alert.alert(
      tRecord("alerts.deleteTag.title"),
      tRecord("alerts.deleteTag.message", { tag: value }),
      [
      { text: tCommon("actions.cancel"), style: "cancel" },
      {
        text: tRecord("alerts.deleteTag.confirm"),
        style: "destructive",
        onPress: async () => {
          if (type === "people") {
            await onDeleteCustomPerson(value);
            // 如果当前选中，取消选中
            if (selectedPeople.includes(value)) {
              onPeopleToggle(value);
            }
          } else {
            await onDeleteCustomTrigger(value);
            // 如果当前选中，取消选中
            if (selectedTriggers.includes(value)) {
              onTriggersToggle(value);
            }
          }
        },
      },
    ],
    );
  };

  return (
    <>
      {/* 1. Mood Selector */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{tRecord("sections.mood.title")}</Text>
        <View style={styles.moodContainer}>
          {MOOD_LEVEL_VALUES.map((level) => {
              const config = MOOD_CONFIG[level as MoodLevel];
              const moodLabel = getMoodLabel(level as MoodLevel);
              const isSelected = moodLevel === level;
              return (
                <TouchableOpacity
                  key={level}
                  onPress={() => onMoodLevelChange(level as MoodLevel)}
                  onLongPress={() => {
                    setSelectedMoodTip(level as MoodLevel);
                    setMoodTipVisible(true);
                    triggerHaptic("light");
                  }}
                  style={[
                    styles.moodButton,
                    isSelected && styles.moodButtonSelected,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={tRecord("moodSelector.accessibilityLabel", {
                    label: moodLabel,
                  })}
                  accessibilityHint={tRecord("moodSelector.accessibilityHint", {
                    label: moodLabel,
                  })}
                  accessibilityState={{ selected: isSelected }}
                >
                  <View
                    style={[
                      styles.moodIconContainer,
                      isSelected && styles.moodIconContainerSelected,
                    ]}
                  >
                    {getMoodIcon(
                      config.iconName,
                      isSelected
                        ? colors.text.inverse
                        : colors.mood.icon[
                            `level${config.level}` as keyof typeof colors.mood.icon
                          ],
                      22,
                    )}
                  </View>
                  <Text
                    style={[
                      styles.moodLabel,
                      isSelected && styles.moodLabelSelected,
                    ]}
                    numberOfLines={2}
                    adjustsFontSizeToFit
                    minimumFontScale={0.8}
                  >
                    {moodLabel}
                  </Text>
                </TouchableOpacity>
              );
            })}
        </View>
      </View>

      {/* 2. Content Input */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {tRecord("sections.content.title")}
        </Text>
        {showFirstEntryHint ? (
          <Text style={styles.firstEntryHint} testID="record-first-entry-hint">
            {tOnboarding("firstEntry.hint")}
          </Text>
        ) : null}
        <View style={styles.contentRow}>
          <TextInput
            testID="mood-content-input"
            value={content}
            onChangeText={onContentChange}
            onFocus={onContentFocus}
            onBlur={onContentBlur}
            placeholder={
              contentPlaceholder ?? tRecord("sections.content.placeholder")
            }
            multiline
            numberOfLines={4}
            style={styles.contentInput}
            placeholderTextColor={colors.gray[400]}
            returnKeyType="default"
            blurOnSubmit={false}
            textAlignVertical="top"
            maxLength={1000}
            accessibilityLabel={tRecord("sections.content.accessibilityLabel")}
            accessibilityHint={tRecord("sections.content.accessibilityHint")}
          />
          {onMicPress ? (
            <TouchableOpacity
              style={styles.micButton}
              onPress={onMicPress}
              accessibilityRole="button"
              accessibilityLabel={tRecord("mic.a11y")}
              accessibilityState={{ selected: micActive }}
              hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
              testID="mood-mic-button"
            >
              <AppIcon
                name={Mic}
                size={DESIGN_TOKENS.iconSize.md}
                color={micActive ? colors.brand : colors.text.secondary}
              />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* D-14: EntryEditor-owned recording dock slot — immediately under content/mic */}
      {audioDock}

      {/* 3. People Tags — always visible (D-08); before deadline */}
      <TagSelector
        title={peopleSectionTitle ?? tRecord("sections.people.title")}
        options={allPeople}
        selected={selectedPeople}
        customOptions={customPeopleOptions}
        onToggle={onPeopleToggle}
        onAdd={(val) => handleAddCustomTag("people", val)}
        onDelete={(val) => handleDeleteCustomTag("people", val)}
        getLabel={getPeopleLabel}
      />

      {/* 4. Deadline — always visible (D-08) */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {tRecord("sections.deadline.title")}
        </Text>
        <View style={styles.deadlineContainer}>
          {Object.entries(DEADLINE_CONFIG).map(([key]) => {
            const deadlineLabel = getDeadlineLabel(key);
            const isSelected = !isCustomDeadline && deadline === key;
            return (
              <AppChip
                key={key}
                label={deadlineLabel}
                selected={isSelected}
                onPress={() => {
                  onDeadlineChange(key);
                  onCustomDeadlineChange(false, "");
                }}
                accessibilityLabel={tRecord(
                  "deadlineSelector.accessibilityLabel",
                  { label: deadlineLabel },
                )}
                accessibilityHint={tRecord(
                  "deadlineSelector.accessibilityHint",
                  { label: deadlineLabel },
                )}
              />
            );
          })}

          <AppChip
            label={tRecord("customDeadline.button")}
            selected={isCustomDeadline}
            onPress={() => onCustomDeadlineChange(true, customDeadlineText)}
            accessibilityLabel={tRecord("customDeadline.accessibilityLabel")}
            accessibilityHint={tRecord("customDeadline.accessibilityHint")}
            leading={
              <AppIcon
                name={Edit}
                size={14}
                color={
                  isCustomDeadline ? colors.brand : colors.gray[500]
                }
              />
            }
          />
        </View>

        {isCustomDeadline && (
          <TextInput
            value={customDeadlineText}
            onChangeText={(text) => onCustomDeadlineChange(true, text)}
            placeholder={tRecord("customDeadline.placeholder")}
            style={styles.customDeadlineInput}
            placeholderTextColor={colors.gray[400]}
            autoFocus
            returnKeyType="done"
            blurOnSubmit={true}
            maxLength={50}
            onSubmitEditing={() => Keyboard.dismiss()}
          />
        )}
      </View>

      {/* D-09 / D-11: fold gates triggers only — showAdvanced still defaults from !compactMode */}
      {compactMode && !showAdvanced ? (
        <TouchableOpacity
          style={styles.advancedToggle}
          onPress={() => toggleAdvanced(true)}
          accessibilityRole="button"
          accessibilityLabel={tRecord("advanced.expandA11y")}
          testID="mood-extras-expand"
        >
          <Text style={styles.advancedToggleText}>
            {tRecord("advanced.foldLabel")}
          </Text>
          <AppIcon
            name={ChevronDown}
            size={DESIGN_TOKENS.iconSize.sm}
            color={colors.text.secondary}
          />
        </TouchableOpacity>
      ) : null}

      {showAdvanced ? (
        <>
          {/* 5. Trigger Tags（折叠区；无底边距，由 Record 操作栏统一控制上下间距） */}
          <TagSelector
            title={triggersSectionTitle ?? tRecord("sections.triggers.title")}
            options={allTriggers}
            selected={selectedTriggers}
            customOptions={customTriggerOptions}
            onToggle={onTriggersToggle}
            onAdd={(val) => handleAddCustomTag("trigger", val)}
            onDelete={(val) => handleDeleteCustomTag("trigger", val)}
            prefix="#"
            isLastSection
            getLabel={getTriggerLabel}
          />
        </>
      ) : null}

      {compactMode && showAdvanced ? (
        <TouchableOpacity
          style={styles.advancedToggle}
          onPress={() => toggleAdvanced(false)}
          accessibilityRole="button"
          accessibilityLabel={tRecord("advanced.collapseA11y")}
          testID="mood-extras-collapse"
        >
          <Text style={styles.advancedToggleText}>
            {tRecord("advanced.foldLabel")}
          </Text>
          <View style={{ transform: [{ rotate: "180deg" }] }}>
            <AppIcon
              name={ChevronDown}
              size={DESIGN_TOKENS.iconSize.sm}
              color={colors.text.secondary}
            />
          </View>
        </TouchableOpacity>
      ) : null}

      {/* 情绪等级提示 Modal */}
      <Modal
        visible={moodTipVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setMoodTipVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMoodTipVisible(false)}
        >
          <View style={styles.moodTipContainer}>
            {selectedMoodTip && (
              <>
                <View style={styles.moodTipIconContainer}>
                  {getMoodIcon(
                    MOOD_CONFIG[selectedMoodTip].iconName,
                    colors.mood.icon[
                      `level${MOOD_CONFIG[selectedMoodTip].level}` as keyof typeof colors.mood.icon
                    ],
                    48,
                  )}
                </View>
                <Text style={styles.moodTipTitle}>
                  {getMoodLabel(selectedMoodTip)}
                </Text>
                <Text style={styles.moodTipDescription}>
                  {getMoodDescription(selectedMoodTip)}
                </Text>
                <TouchableOpacity
                  style={styles.moodTipCloseButton}
                  onPress={() => setMoodTipVisible(false)}
                >
                  <Text style={styles.moodTipCloseText}>
                    {tRecord("moodTip.close")}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

/**
 * Helper function to compare arrays for equality
 * Handles null and undefined gracefully
 */
const MoodFormComparison = (
  prevProps: MoodFormProps,
  nextProps: MoodFormProps
): boolean => {
  try {
    // Compare primitive values
    if (
      prevProps.moodLevel !== nextProps.moodLevel ||
      prevProps.content !== nextProps.content ||
      prevProps.deadline !== nextProps.deadline ||
      prevProps.isCustomDeadline !== nextProps.isCustomDeadline ||
      prevProps.customDeadlineText !== nextProps.customDeadlineText
    ) {
      return false;
    }

    // Compare arrays with deep equality
    if (
      !areOrderedStringArraysEqual(
        prevProps.selectedPeople,
        nextProps.selectedPeople,
      ) ||
      !areOrderedStringArraysEqual(
        prevProps.selectedTriggers,
        nextProps.selectedTriggers,
      ) ||
      !areOrderedStringArraysEqual(
        prevProps.customPeopleOptions,
        nextProps.customPeopleOptions,
      ) ||
      !areOrderedStringArraysEqual(
        prevProps.customTriggerOptions,
        nextProps.customTriggerOptions,
      ) ||
      !areOrderedStringArraysEqual(prevProps.allPeople, nextProps.allPeople) ||
      !areOrderedStringArraysEqual(prevProps.allTriggers, nextProps.allTriggers)
    ) {
      return false;
    }

    // Compare callback functions by reference
    // Note: Parent components should use useCallback for these to maintain referential equality
    if (
      prevProps.onMoodLevelChange !== nextProps.onMoodLevelChange ||
      prevProps.onContentChange !== nextProps.onContentChange ||
      prevProps.onDeadlineChange !== nextProps.onDeadlineChange ||
      prevProps.onCustomDeadlineChange !== nextProps.onCustomDeadlineChange ||
      prevProps.onPeopleToggle !== nextProps.onPeopleToggle ||
      prevProps.onTriggersToggle !== nextProps.onTriggersToggle ||
      prevProps.onAddCustomPerson !== nextProps.onAddCustomPerson ||
      prevProps.onAddCustomTrigger !== nextProps.onAddCustomTrigger ||
      prevProps.onDeleteCustomPerson !== nextProps.onDeleteCustomPerson ||
      prevProps.onDeleteCustomTrigger !== nextProps.onDeleteCustomTrigger ||
      prevProps.onSubmit !== nextProps.onSubmit ||
      prevProps.compactMode !== nextProps.compactMode ||
      prevProps.showFirstEntryHint !== nextProps.showFirstEntryHint ||
      prevProps.contentPlaceholder !== nextProps.contentPlaceholder ||
      prevProps.denseSections !== nextProps.denseSections ||
      prevProps.onContentFocus !== nextProps.onContentFocus ||
      prevProps.onContentBlur !== nextProps.onContentBlur ||
      prevProps.onMicPress !== nextProps.onMicPress ||
      prevProps.micActive !== nextProps.micActive ||
      prevProps.audioDock !== nextProps.audioDock ||
      prevProps.peopleSectionTitle !== nextProps.peopleSectionTitle ||
      prevProps.triggersSectionTitle !== nextProps.triggersSectionTitle ||
      prevProps.getPeopleLabel !== nextProps.getPeopleLabel ||
      prevProps.getTriggerLabel !== nextProps.getTriggerLabel
    ) {
      return false;
    }

    // All props are equal
    return true;
  } catch (error) {
    console.error('MoodForm memo comparison error:', error);
    // On error, assume props are different (safe default - will re-render)
    return false;
  }
};

/**
 * Memoized MoodForm component
 * Prevents unnecessary re-renders when parent state changes don't affect form props
 */
const MoodForm = React.memo(MoodFormComponent, MoodFormComparison);

export default MoodForm;
