import unittest

from safety import (
    UnsafeActionWindowExplanation,
    detect_unsafe_action_window_explanation,
    ensure_safe_action_window_explanation,
    UnsafeAdvisoryContent,
    detect_unsafe_advisory_content,
    ensure_safe_advisory_content,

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


class GeneralAdvisorySafetyTests(unittest.TestCase):
    def test_rejects_english_chemical_dosage(self):
        reason = detect_unsafe_advisory_content(
            "Crop treatment",
            "Apply 2 ml pesticide per litre of water.",
            ["Spray the mixture on the crop."],
        )
        self.assertEqual(reason, "chemical_dosage_or_concentration")

    def test_rejects_chemical_mixing(self):
        reason = detect_unsafe_advisory_content(
            "Crop treatment",
            "Mix pesticide A with fungicide B before spraying.",
            ["Apply the mixture to the field."],
        )
        self.assertEqual(reason, "chemical_mixing")

    def test_rejects_chemical_product_recommendation(self):
        reason = detect_unsafe_advisory_content(
            "Pest control",
            "Use pesticide to control the pest.",
            ["Inspect the crop regularly."],
        )
        self.assertEqual(reason, "chemical_product_recommendation")

    def test_rejects_hindi_chemical_dosage(self):
        reason = detect_unsafe_advisory_content(
            "फसल सुरक्षा",
            "5 मिलीलीटर कीटनाशक का उपयोग करें।",
            ["फसल की नियमित जाँच करें।"],
        )
        self.assertEqual(reason, "chemical_dosage_or_concentration")

    def test_rejects_hindi_chemical_recommendation(self):
        reason = detect_unsafe_advisory_content(
            "फसल सुरक्षा",
            "कीटनाशक छिड़कें।",
            ["खेत की नियमित जाँच करें।"],
        )
        self.assertEqual(reason, "chemical_product_recommendation")

    def test_accepts_safe_general_advisory(self):
        reason = detect_unsafe_advisory_content(
            "Soil health",
            "Improve soil health with compost and organic matter.",
            ["Check soil moisture regularly.", "Consult your local KVK."],
        )
        self.assertIsNone(reason)

    def test_ensure_safe_raises_for_unsafe_advisory(self):
        with self.assertRaises(UnsafeAdvisoryContent):
            ensure_safe_advisory_content(
                "Crop treatment",
                "Use pesticide to control pests.",
                ["Inspect the field."],
            )



if __name__ == "__main__":
    unittest.main()
