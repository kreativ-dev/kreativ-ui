import { codeBlockRecipes } from "@/components/code/CodeBlock/CodeBlock.recipe";
import { toastRecipes } from "@/components/feedback/Toast/Toast.recipe";
import { resizableRecipes } from "@/components/layout/Resizable/Resizable.recipe";
import { tableRecipes } from "@/components/layout/Table/Table.recipe";
import { carouselRecipes } from "@/components/overlays/Carousel/Carousel.recipe";
import { confirmRecipes } from "@/components/overlays/Confirm/Confirm.recipe";
import { lightBoxRecipes } from "@/components/overlays/Lightbox/LightBox.recipe";
import { menuRecipes } from "@/components/overlays/Menu/Menu.recipe";
import { tooltipRecipes } from "@/components/overlays/Tooltip/Tooltip.recipe";
import { headingRecipe } from "@/components/typography/Heading/Heading.recipe";
import { textRecipe } from "@/components/typography/Text/Text.recipe";
import { RecipeCollection } from "@splenddev/kreativ-core";
import { boxRecipe } from "./recipes/box";
import { buttonRecipe } from "./recipes/button";
import { buttonGroupRecipe } from "./recipes/buttonGroup";
import {
  cardBodyRecipe,
  cardFooterRecipe,
  cardHeaderRecipe,
  cardMediaRecipe,
  cardOverlayRecipe,
  cardRecipe,
} from "./recipes/card";
import { checkboxRecipe } from "./recipes/checkbox";
import { containerRecipe } from "./recipes/container";
import { flexRecipe } from "./recipes/flex";
import { formControlRecipe } from "./recipes/formControl";
import { gridRecipe } from "./recipes/grid";
import { inputRecipe } from "./recipes/input";
import { linkRecipe } from "./recipes/link";
import { markdownEditorRecipe } from "./recipes/markdownEditor";
import {
  numberStepperRecipe,
  numberStepperButtonRecipe,
  numberStepperButtonsRecipe,
} from "./recipes/numberStepper";
import {
  repeaterRemoveRecipe,
  repeaterMoveUpRecipe,
  repeaterMoveDownRecipe,
  repeaterAddRecipe,
  repeaterItemRecipe,
  repeaterItemsRecipe,
} from "./recipes/repeater";
import { scrollAreaRecipe } from "./recipes/scrollArea";
import { switchRecipe } from "./recipes/switch";
import { textareaRecipe } from "./recipes/textarea";
import { guidedTourRecipes } from "@/components/overlays/GuidedTour/GuidedTour.recipe";
import { feedbackRecipes } from "@/components/feedback/Feedback/Feedback.recipe";
import { loaderRecipes } from "@/components/feedback/Loader/Loader.recipe";
import { dialogRecipes } from "@/components/overlays/Dialog/Dialog.recipe";

export const defaultRecipes = {
  Box: boxRecipe,
  Button: buttonRecipe,
  ButtonGroup: buttonGroupRecipe,
  Checkbox: checkboxRecipe,
  Flex: flexRecipe,
  FormControl: formControlRecipe,
  Input: inputRecipe,
  Textarea: textareaRecipe,
  MarkdownEditor: markdownEditorRecipe,
  Switch: switchRecipe,
  Container: containerRecipe,
  Link: linkRecipe,
  Text: textRecipe,
  Heading: headingRecipe,
  RepeaterRemove: repeaterRemoveRecipe,
  RepeaterMoveUp: repeaterMoveUpRecipe,
  RepeaterMoveDown: repeaterMoveDownRecipe,
  RepeaterAdd: repeaterAddRecipe,
  RepeaterItem: repeaterItemRecipe,
  RepeaterItems: repeaterItemsRecipe,
  NumberStepper: numberStepperRecipe,
  NumberStepperButton: numberStepperButtonRecipe,
  NumberStepperButtons: numberStepperButtonsRecipe,
  CardBody: cardBodyRecipe,
  CardFooter: cardFooterRecipe,
  CardHeader: cardHeaderRecipe,
  CardMedia: cardMediaRecipe,
  CardOverlay: cardOverlayRecipe,
  Card: cardRecipe,
  ScrollArea: scrollAreaRecipe,
  Grid: gridRecipe,
  ...toastRecipes,
  ...tooltipRecipes,
  ...confirmRecipes,
  ...menuRecipes,
  ...carouselRecipes,
  ...tableRecipes,
  ...codeBlockRecipes,
  ...resizableRecipes,
  ...dialogRecipes,
  ...lightBoxRecipes,
  ...guidedTourRecipes,
  ...feedbackRecipes,
  ...loaderRecipes,
} satisfies RecipeCollection;
