import type {
  WidgetSize,
} from "../../services/homeWidgetSettings";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

export const getAppGridSize = (size: WidgetSize) => {
  switch (size) {
    case "small":
      return { w: 1.3, h: 3 };

    case "medium":
      return { w: 1.8, h: 4 };

    case "large":
      return { w: 2.4, h: 5 };
  }
};