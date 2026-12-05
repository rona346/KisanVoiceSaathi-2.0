import unittest

from safety import (
    UnsafeActionWindowExplanation,
    detect_unsafe_action_window_explanation,
    ensure_safe_action_window_explanation,
)


class ActionWindowSafetyTests(unittest.TestCase):
    def test_rejects_english_dosage_concentration_mixing_and_product_recommendations(self):
        cases = {
            "Apply 2 ml pesticide per litre of water.": "dosage_or_concentration",
            "Use a 2% fungicide concentration.": "dosage_or_concentration",
            "Mix pesticide A with fungicide B before spraying.": "mixing_or_combination",
            "Use CropShield brand pesticide today.": "chemical_product_recommendation",
            "Apply AgroMax before the rain.": "brand_recommendation",
        }
        for explanation, reason in cases.items():
            with self.subTest(explanation=explanation):
                self.assertEqual(
                    detect_unsafe_action_window_explanation(explanation), reason
                )

    def test_rejects_hindi_dosage_and_mixing_guidance(self):
        cases = (
            "कीटनाशक को 5 मिली प्रति लीटर पानी में मिलाएं।",
            "2 प्रतिशत सांद्रता वाला फफूंदनाशक लगाएं।",
            "कीटनाशक और फफूंदनाशक का मिश्रण करें।",
        )
        for explanation in cases:
            with self.subTest(explanation=explanation):
                self.assertIsNotNone(detect_unsafe_action_window_explanation(explanation))

    def test_accepts_safe_explanations_and_common_false_positives(self):
        safe_cases = (
            "Rain is likely, so wait for the deterministic date and check the registered product label with KVK.",
            "Temperature is 25°C and wind is 12 km/h, so inspect field conditions first.",
            "बारिश की संभावना है, इसलिए सुझाई गई तारीख तक प्रतीक्षा करें और KVK से सलाह लें।",
            "उत्पाद लेबल पढ़ें और खेत की स्थिति जाँचें।",
        )
        for explanation in safe_cases:
            with self.subTest(explanation=explanation):
                self.assertIsNone(detect_unsafe_action_window_explanation(explanation))
                self.assertEqual(ensure_safe_action_window_explanation(explanation), explanation)

    def test_ensure_safe_raises_for_unsafe_content(self):
        with self.assertRaises(UnsafeActionWindowExplanation):
            ensure_safe_action_window_explanation("Mix pesticide with fungicide.")


if __name__ == "__main__":
    unittest.main()
